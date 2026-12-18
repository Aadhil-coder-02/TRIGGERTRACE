import os
import json
import math
import sqlite3
from datetime import datetime, timedelta
import requests
from flask import current_app, g

# ============================================================================
# US EPA 24-hour PM2.5 Breakpoints (µg/m³)
# Source: US EPA Revised Air Quality Standards for Fine Particle Pollution
# (2024 NAAQS 24-hour PM2.5 Breakpoints, 40 CFR Part 58, Table 2 to Subpart G)
# Breakpoints:
#   0.0 - 9.0 µg/m³: Good ('good')
#   9.1 - 35.4 µg/m³: Moderate ('moderate')
#   35.5 - 55.4 µg/m³: Unhealthy for Sensitive Groups ('sensitive')
#   55.5 - 125.4 µg/m³: Unhealthy ('unhealthy')
#   125.4 and above: Very Unhealthy ('very_unhealthy')
# ============================================================================
EPA_PM25_BREAKPOINTS = [
    (9.0, 'good'),
    (35.4, 'moderate'),
    (55.4, 'sensitive'),
    (125.4, 'unhealthy'),
    (float('inf'), 'very_unhealthy')
]

def classify_pm25(val):
    """
    Classify a PM2.5 concentration (µg/m³) into EPA categories:
    'good', 'moderate', 'sensitive', 'unhealthy', 'very_unhealthy'.
    Returns None if val is None or cannot be parsed. Never guesses.
    """
    if val is None:
        return None
    try:
        fval = float(val)
    except (ValueError, TypeError):
        return None

    if math.isnan(fval) or math.isinf(fval) or fval < 0:
        return None

    for upper, category in EPA_PM25_BREAKPOINTS:
        if fval <= upper:
            return category
    return 'very_unhealthy'

def resolve_coordinates(district, lat=None, lon=None):
    """
    Resolves (lat, lon) for a district name, defaulting to configured coordinates
    for Coimbatore or when geocoding is unavailable.
    """
    if lat is not None and lon is not None:
        return float(lat), float(lon)

    default_lat = current_app.config.get('DEFAULT_LATITUDE', 11.0168) if current_app else 11.0168
    default_lon = current_app.config.get('DEFAULT_LONGITUDE', 76.9558) if current_app else 76.9558

    clean = (district or '').replace('(synthetic)', '').replace('(Synthetic)', '').strip()
    if not clean or 'coimbatore' in clean.lower():
        return float(default_lat), float(default_lon)

    try:
        geo_res = requests.get(
            'https://geocoding-api.open-meteo.com/v1/search',
            params={'name': clean, 'count': 1, 'language': 'en', 'format': 'json'},
            timeout=5
        )
        if geo_res.ok:
            results = geo_res.json().get('results') or []
            if results:
                return float(results[0]['latitude']), float(results[0]['longitude'])
    except Exception:
        pass

    return float(default_lat), float(default_lon)

def get_live_conditions(district=None, lat=None, lon=None):
    """
    Fetches live weather (temperature, humidity, rainfall) and air quality (PM2.5)
    from Open-Meteo current APIs. Never returns stale cached rows as live.
    Returns None if live fetch is disabled (USE_CACHE_ONLY=1) or fails.
    """
    use_cache_only = int(current_app.config.get('USE_CACHE_ONLY', 0)) if current_app else 0
    if use_cache_only == 1:
        return None

    target_district = (district or '').strip() or (
        current_app.config.get('DEFAULT_DISTRICT', 'Coimbatore') if current_app else 'Coimbatore'
    )
    resolved_lat, resolved_lon = resolve_coordinates(target_district, lat=lat, lon=lon)

    try:
        weather_res = requests.get(
            'https://api.open-meteo.com/v1/forecast',
            params={
                'latitude': resolved_lat,
                'longitude': resolved_lon,
                'current': 'temperature_2m,relative_humidity_2m,rain',
                'timezone': 'auto'
            },
            timeout=10
        )
        if not weather_res.ok:
            return None
        w_json = weather_res.json()
        w_curr = w_json.get('current')
        if not w_curr:
            return None

        pm2_5 = None
        try:
            air_res = requests.get(
                'https://air-quality-api.open-meteo.com/v1/air-quality',
                params={
                    'latitude': resolved_lat,
                    'longitude': resolved_lon,
                    'current': 'pm2_5',
                    'timezone': 'auto'
                },
                timeout=10
            )
            if air_res.ok:
                a_curr = air_res.json().get('current') or {}
                pm2_5 = a_curr.get('pm2_5')
        except Exception as e:
            print(f"[environment] Open-Meteo live air-quality fetch failed: {e}")

        return {
            'district': target_district,
            'observed_at': w_curr.get('time'),
            'temperature': w_curr.get('temperature_2m'),
            'humidity': w_curr.get('relative_humidity_2m'),
            'rainfall': w_curr.get('rain'),
            'pm2_5': pm2_5,
            'pm2_5_category': classify_pm25(pm2_5),
            'source': 'open-meteo',
            'attribution': {
                'weather': 'Weather and air quality: Open-Meteo.com (CC BY 4.0)',
                'air_quality': 'Air quality data: CAMS via Open-Meteo.com'
            }
        }
    except Exception as e:
        print(f"[environment] Open-Meteo live weather fetch failed: {e}")
        return None

def get_db():
    if 'db' not in g:
        from app import get_db as app_get_db
        return app_get_db()
    return g.db

def get_hourly(district, start_date, end_date, lat=None, lon=None):
    """
    Returns a list of dicts for hourly weather and PM2.5 readings.
    start_date and end_date are string dates 'YYYY-MM-DD'.
    """
    db = get_db()
    cache_dir = current_app.config.get('CACHE_DIR', os.path.join(os.path.dirname(__file__), '..', 'data', 'cache'))
    use_cache_only = int(current_app.config.get('USE_CACHE_ONLY', 0))

    if lat is None:
        lat = current_app.config.get('DEFAULT_LATITUDE')
    if lon is None:
        lon = current_app.config.get('DEFAULT_LONGITUDE')

    start_dt = datetime.strptime(start_date, '%Y-%m-%d')
    end_dt = datetime.strptime(end_date, '%Y-%m-%d') + timedelta(days=1)

    start_iso = start_dt.strftime('%Y-%m-%d 00:00')
    end_iso = (end_dt - timedelta(hours=1)).strftime('%Y-%m-%d 23:00')

    clean_dist = (district or '').strip()
    cur = db.cursor()
    cur.execute(
        """
        SELECT observed_at, pm2_5, humidity, temperature, rainfall
        FROM environment_cache
        WHERE (LOWER(district) = LOWER(?) OR LOWER(district) LIKE LOWER(?) || '%' OR LOWER(?) LIKE LOWER(district) || '%')
          AND observed_at >= ? AND observed_at <= ?
        ORDER BY observed_at ASC
        """,
        (clean_dist, clean_dist, clean_dist, start_iso[:10], end_iso[:10] + 'T23:59:59')
    )
    rows = cur.fetchall()

    cache_map = {}
    for r in rows:
        cache_map[r['observed_at']] = {
            'observed_at': r['observed_at'],
            'pm2_5': r['pm2_5'],
            'humidity': r['humidity'],
            'temperature': r['temperature'],
            'rainfall': r['rainfall']
        }

    total_expected_hours = int((end_dt - start_dt).total_seconds() // 3600)
    expected_times = [
        (start_dt + timedelta(hours=i)).strftime('%Y-%m-%dT%H:00')
        for i in range(total_expected_hours)
    ]

    missing = [t for t in expected_times if t not in cache_map and t.replace('T', ' ') not in cache_map]
    is_synthetic = 'synthetic' in (district or '').lower()

    if missing and not is_synthetic and use_cache_only != 1 and lat is not None and lon is not None:
        try:
            weather_url = 'https://archive-api.open-meteo.com/v1/archive'
            weather_params = {
                'latitude': lat,
                'longitude': lon,
                'start_date': start_date,
                'end_date': end_date,
                'hourly': 'temperature_2m,relative_humidity_2m,rain',
                'timezone': 'auto'
            }
            w_res = requests.get(weather_url, params=weather_params, timeout=10)
            w_data = w_res.json() if w_res.ok else None

            air_url = 'https://air-quality-api.open-meteo.com/v1/air-quality'
            air_params = {
                'latitude': lat,
                'longitude': lon,
                'start_date': start_date,
                'end_date': end_date,
                'hourly': 'pm2_5',
                'timezone': 'auto'
            }
            a_res = requests.get(air_url, params=air_params, timeout=10)
            a_data = a_res.json() if a_res.ok else None

            try:
                os.makedirs(cache_dir, exist_ok=True)
                if w_data and 'hourly' in w_data:
                    cache_file = os.path.join(cache_dir, f"{district}_{start_date}_{end_date}_weather.json")
                    with open(cache_file, 'w', encoding='utf-8') as f:
                        json.dump(w_data, f)
                if a_data and 'hourly' in a_data:
                    cache_file = os.path.join(cache_dir, f"{district}_{start_date}_{end_date}_air.json")
                    with open(cache_file, 'w', encoding='utf-8') as f:
                        json.dump(a_data, f)
            except OSError as cache_err:
                print(f"[environment] Cache write skipped (read-only filesystem): {cache_err}")

            if w_data and 'hourly' in w_data:
                wh = w_data['hourly']
                ah = a_data.get('hourly', {}) if a_data else {}
                times = wh.get('time', [])
                temps = wh.get('temperature_2m', [])
                hums = wh.get('relative_humidity_2m', [])
                rains = wh.get('rain', [])
                pm_times = ah.get('time', [])
                pms = ah.get('pm2_5', [])
                pm_dict = dict(zip(pm_times, pms))

                for idx, t in enumerate(times):
                    obs_at = t
                    pm_val = pm_dict.get(t)
                    temp_val = temps[idx] if idx < len(temps) else None
                    hum_val = hums[idx] if idx < len(hums) else None
                    rain_val = rains[idx] if idx < len(rains) else None

                    cur.execute(
                        """
                        INSERT OR REPLACE INTO environment_cache
                        (district, observed_at, pm2_5, humidity, temperature, rainfall, source, fetched_at)
                        VALUES (?, ?, ?, ?, ?, ?, 'open-meteo', CURRENT_TIMESTAMP)
                        """,
                        (district, obs_at, pm_val, hum_val, temp_val, rain_val)
                    )
                    cache_map[obs_at] = {
                        'observed_at': obs_at,
                        'pm2_5': pm_val,
                        'humidity': hum_val,
                        'temperature': temp_val,
                        'rainfall': rain_val
                    }
                db.commit()
        except Exception as e:
            print(f"[environment] Open-Meteo fetch failed: {e}")

    result = []
    for t in expected_times:
        if t in cache_map:
            result.append(cache_map[t])
        elif t.replace('T', ' ') in cache_map:
            result.append(cache_map[t.replace('T', ' ')])
    return result
