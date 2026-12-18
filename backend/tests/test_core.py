import os
import sys
import csv
from pathlib import Path
from datetime import datetime, timedelta
import numpy as np
import pytest

# Add backend and data to sys.path
TEST_DIR = Path(__file__).resolve().parent
BACKEND_DIR = TEST_DIR.parent
DATA_DIR = BACKEND_DIR.parent / 'data'
sys.path.insert(0, str(BACKEND_DIR))

from analysis import (
    make_daily_table,
    aggregate_hourly_to_daily,
    get_verdict,
    run_analysis,
    DISCLAIMER
)

# Test environment settings
MIN_ATTACKS = 10
MIN_CHECKIN_DAYS = 30
BOOTSTRAP_RESAMPLES = 200

# ============================================================================
# Feature Tests
# ============================================================================

def test_empty_input():
    rows = make_daily_table([], {}, {})
    assert rows == []

def test_symptom_free_eligibility():
    attack_dates = []
    checkins = {'2026-08-05': 0}
    env = {'2026-08-04': {'pm2_5': 20.0, 'humidity': 50.0, 'temperature': 25.0, 'rainfall': 0.0},
           '2026-08-05': {'pm2_5': 22.0, 'humidity': 55.0, 'temperature': 26.0, 'rainfall': 0.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    row_05 = next(r for r in rows if r['date'] == '2026-08-05')
    assert row_05['checked_in'] == 1
    assert row_05['attack'] == 0
    assert row_05['symptom_free'] == 1
    assert row_05['eligible'] == 1

def test_symptomatic_checkin_not_eligible():
    attack_dates = []
    checkins = {'2026-08-05': 1}
    env = {'2026-08-04': {'pm2_5': 20.0}, '2026-08-05': {'pm2_5': 22.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    row_05 = next(r for r in rows if r['date'] == '2026-08-05')
    assert row_05['checked_in'] == 1
    assert row_05['symptom_free'] == 0
    assert row_05['eligible'] == 0

def test_no_checkin_never_assumed_symptom_free():
    attack_dates = []
    checkins = {}
    env = {'2026-08-04': {'pm2_5': 20.0}, '2026-08-05': {'pm2_5': 22.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    row_05 = next(r for r in rows if r['date'] == '2026-08-05')
    assert row_05['checked_in'] == 0
    assert row_05['attack'] == 0
    assert row_05['symptom_free'] == 0
    assert row_05['eligible'] == 0

def test_attack_day_eligible_without_checkin():
    attack_dates = ['2026-08-05']
    checkins = {}
    env = {'2026-08-04': {'pm2_5': 20.0}, '2026-08-05': {'pm2_5': 22.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    row_05 = next(r for r in rows if r['date'] == '2026-08-05')
    assert row_05['attack'] == 1
    assert row_05['checked_in'] == 0
    assert row_05['symptom_free'] == 0
    assert row_05['eligible'] == 1

def test_attack_day_not_symptom_free_even_with_no_symptoms_checkin():
    attack_dates = ['2026-08-05']
    checkins = {'2026-08-05': 0}
    env = {'2026-08-04': {'pm2_5': 20.0}, '2026-08-05': {'pm2_5': 22.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    row_05 = next(r for r in rows if r['date'] == '2026-08-05')
    assert row_05['attack'] == 1
    assert row_05['checked_in'] == 1
    assert row_05['symptom_free'] == 0
    assert row_05['eligible'] == 1

def test_lag_uses_previous_day():
    attack_dates = ['2026-08-05']
    checkins = {'2026-08-05': 0}
    env = {'2026-08-04': {'pm2_5': 42.5}, '2026-08-05': {'pm2_5': 18.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    row_05 = next(r for r in rows if r['date'] == '2026-08-05')
    assert row_05['pm25_lag1'] == 42.5

def test_first_day_lag_is_none():
    attack_dates = ['2026-08-05']
    checkins = {}
    env = {'2026-08-05': {'pm2_5': 22.0}}
    rows = make_daily_table(attack_dates, checkins, env)
    first_row = rows[0]
    # Earliest date is 2026-08-04 (min_date - 1 day), its lag needs 2026-08-03 which is None
    assert first_row['pm25_lag1'] is None

def test_rows_cover_every_day_in_range():
    attack_dates = ['2026-08-01', '2026-08-10']
    checkins = {}
    env = {}
    rows = make_daily_table(attack_dates, checkins, env)
    # Range is 2026-07-31 to 2026-08-10 inclusive = 11 days
    assert len(rows) == 11
    dates = [r['date'] for r in rows]
    start = datetime(2026, 7, 31)
    for i, d in enumerate(dates):
        expected = (start + timedelta(days=i)).strftime('%Y-%m-%d')
        assert d == expected

def test_hourly_to_daily_mean_and_rain_sum():
    hourly = [
        {'observed_at': '2026-08-01T00:00', 'pm2_5': 20.0, 'humidity': 60.0, 'temperature': 24.0, 'rainfall': 1.5},
        {'observed_at': '2026-08-01T12:00', 'pm2_5': 40.0, 'humidity': 80.0, 'temperature': 30.0, 'rainfall': 2.5},
    ]
    daily = aggregate_hourly_to_daily(hourly)
    assert '2026-08-01' in daily
    d = daily['2026-08-01']
    assert d['pm2_5'] == 30.0
    assert d['humidity'] == 70.0
    assert d['temperature'] == 27.0
    assert d['rainfall'] == 4.0

# ============================================================================
# Analysis Tests
# ============================================================================

def test_verdict_rules():
    assert get_verdict(1.05, 2.30) == "possible higher risk"
    assert get_verdict(0.40, 0.95) == "possible lower risk"
    assert get_verdict(0.85, 1.45) == "no clear pattern"

def test_too_few_attacks_returns_not_enough_data():
    daily_table = [
        {'date': f'2026-08-{i:02d}', 'attack': 1 if i <= 5 else 0, 'checked_in': 1, 'symptom_free': 0 if i <= 5 else 1, 'eligible': 1,
         'pm25_lag1': 30.0, 'humidity': 60.0, 'temperature': 25.0, 'rainfall': 0.0}
        for i in range(1, 35)
    ]
    res = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res['status'] == 'not_enough_data'
    assert res['n_attack_days'] == 5
    assert 'Need at least 10 attacks' in res['message']

def test_too_few_checkin_days_returns_not_enough_data():
    daily_table = [
        {'date': f'2026-08-{i:02d}', 'attack': 1 if i <= 12 else 0, 'checked_in': 1 if i <= 20 else 0, 'symptom_free': 1 if 13 <= i <= 20 else 0, 'eligible': 1 if i <= 20 else 0,
         'pm25_lag1': 30.0, 'humidity': 60.0, 'temperature': 25.0, 'rainfall': 0.0}
        for i in range(1, 35)
    ]
    res = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res['status'] == 'not_enough_data'
    assert res['n_checkin_days'] == 20
    assert '30 check-in days' in res['message']

def test_empty_input_returns_not_enough_data():
    res = run_analysis(daily_table=[], min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res['status'] == 'not_enough_data'

def test_planted_pm25_pattern():
    # 300 days, seed 1, effect 0.07 (or slightly higher variance)
    rng = np.random.default_rng(1)
    n_days = 300
    daily_table = []
    yesterday_pm25 = 35.0
    
    for i in range(n_days):
        pm25 = float(rng.normal(40.0, 12.0))
        hum = float(rng.normal(60.0, 10.0))
        temp = float(rng.normal(26.0, 3.0))
        rain = float(rng.exponential(2.0))
        
        logit = -1.2 + 0.07 * (yesterday_pm25 - 35.0)
        prob = 1.0 / (1.0 + np.exp(-logit))
        att = 1 if rng.random() < prob else 0
        chk = 1 if rng.random() < 0.85 else 0
        sym_free = 1 if (chk == 1 and att == 0 and rng.random() > 0.05) else 0
        elig = 1 if (att == 1 or sym_free == 1) else 0
        
        daily_table.append({
            'date': f'2026-{(i//30)+1:02d}-{(i%30)+1:02d}',
            'attack': att,
            'checked_in': chk,
            'symptom_free': sym_free,
            'eligible': elig,
            'pm25_lag1': yesterday_pm25,
            'humidity': hum,
            'temperature': temp,
            'rainfall': rain
        })
        yesterday_pm25 = pm25
        
    res = run_analysis(daily_table=daily_table, min_attacks=10, min_checkin_days=30, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res['status'] == 'ok'
    pm25_factor = next(f for f in res['factors'] if f['factor'] == 'pm25_lag1')
    assert pm25_factor['verdict'] == 'possible higher risk'
    assert pm25_factor['odds_ratio'] > 1.5

def test_result_structure():
    rng = np.random.default_rng(42)
    daily_table = [
        {'date': f'2026-08-{i:02d}', 'attack': 1 if i <= 15 else 0, 'checked_in': 1, 'symptom_free': 0 if i <= 15 else 1, 'eligible': 1,
         'pm25_lag1': 30.0 + rng.normal(0, 5), 'humidity': 60.0 + rng.normal(0, 10), 'temperature': 25.0 + rng.normal(0, 2), 'rainfall': float(rng.exponential(1.0))}
        for i in range(1, 50)
    ]
    res = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res['status'] == 'ok'
    for k in ['status', 'n_attack_days', 'n_checkin_days', 'unit', 'confidence_note', 'factors', 'simple_check', 'disclaimer']:
        assert k in res
    for f in res['factors']:
        for fk in ['factor', 'label', 'odds_ratio', 'range_low', 'range_high', 'verdict']:
            assert fk in f

def test_repeatable_results():
    rng = np.random.default_rng(42)
    daily_table = [
        {'date': f'2026-08-{i:02d}', 'attack': 1 if i <= 15 else 0, 'checked_in': 1, 'symptom_free': 0 if i <= 15 else 1, 'eligible': 1,
         'pm25_lag1': 30.0 + rng.normal(0, 5), 'humidity': 60.0 + rng.normal(0, 10), 'temperature': 25.0 + rng.normal(0, 2), 'rainfall': float(rng.exponential(1.0))}
        for i in range(1, 50)
    ]
    res1 = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    res2 = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res1['factors'] == res2['factors']

def test_demo_csv_attack_and_checkin_counts():
    csv_path = DATA_DIR / 'synthetic_sample.csv'
    assert csv_path.exists(), f"Missing {csv_path}"
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = list(csv.DictReader(f))
        
    attack_days = sum(int(r['attack']) for r in reader)
    checkin_days = sum(int(r['checked_in']) for r in reader)
    symptom_free_days = sum(1 for r in reader if int(r['checked_in']) == 1 and r['had_symptoms'] == '0' and int(r['attack']) == 0)
    
    assert attack_days == 16
    assert checkin_days == 75
    assert symptom_free_days == 61

def test_demo_csv_pm25_simple_check_rate_ratio():
    csv_path = DATA_DIR / 'synthetic_sample.csv'
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = list(csv.DictReader(f))
        
    attack_dates = {r['date'] for r in reader if int(r['attack']) == 1}
    checkins = {r['date']: int(r['had_symptoms']) for r in reader if int(r['checked_in']) == 1 and r['had_symptoms'] != ''}
    env_daily = {r['date']: {'pm2_5': float(r['pm2_5']), 'humidity': float(r['humidity']), 'temperature': float(r['temperature']), 'rainfall': float(r['rainfall'])} for r in reader}
    
    daily_table = make_daily_table(attack_dates, checkins, env_daily)
    res = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    
    assert res['status'] == 'ok'
    pm25_sc = res['simple_check']['pm25_lag1']
    assert pm25_sc['rate_ratio'] is not None
    assert pm25_sc['rate_ratio'] > 1.0

def test_confidence_note_small_sample_warning():
    daily_table = [
        {'date': f'2026-08-{i:02d}', 'attack': 1 if i <= 15 else 0, 'checked_in': 1, 'symptom_free': 0 if i <= 15 else 1, 'eligible': 1,
         'pm25_lag1': 30.0, 'humidity': 60.0, 'temperature': 25.0, 'rainfall': 0.0}
        for i in range(1, 50)
    ]
    res = run_analysis(daily_table=daily_table, min_attacks=MIN_ATTACKS, min_checkin_days=MIN_CHECKIN_DAYS, bootstrap_resamples=BOOTSTRAP_RESAMPLES)
    assert res['status'] == 'ok'
    assert 'The sample is still small' in res['confidence_note']

# ============================================================================
# Feature 1: PM2.5 Category & /api/live Tests
# ============================================================================

from environment import classify_pm25
from analysis import risk_today, streak
from app import create_app

def test_pm25_category_boundaries():
    assert classify_pm25(0.0) == 'good'
    assert classify_pm25(9.0) == 'good'
    assert classify_pm25(9.1) == 'moderate'
    assert classify_pm25(35.4) == 'moderate'
    assert classify_pm25(35.5) == 'sensitive'
    assert classify_pm25(55.4) == 'sensitive'
    assert classify_pm25(55.5) == 'unhealthy'
    assert classify_pm25(125.4) == 'unhealthy'
    assert classify_pm25(125.5) == 'very_unhealthy'
    assert classify_pm25(None) is None

def test_live_endpoint_with_mocked_open_meteo(tmp_path, monkeypatch):
    db_file = tmp_path / "test_live.db"
    app = create_app({
        'TESTING': True,
        'DATABASE_PATH': str(db_file),
        'USE_CACHE_ONLY': 0
    })

    class MockResp:
        def __init__(self, payload, ok=True):
            self._payload = payload
            self.ok = ok
        def json(self):
            return self._payload

    def mock_get(url, params=None, timeout=6):
        if 'api.open-meteo.com/v1/forecast' in url:
            return MockResp({
                'current': {
                    'time': '2026-12-18T12:00',
                    'temperature_2m': 29.4,
                    'relative_humidity_2m': 68.0,
                    'rain': 0.0
                }
            })
        if 'air-quality-api.open-meteo.com/v1/air-quality' in url:
            return MockResp({
                'current': {
                    'time': '2026-12-18T12:00',
                    'pm2_5': 41.2
                }
            })
        raise AssertionError(f"Unexpected URL: {url}")

    import environment
    monkeypatch.setattr(environment.requests, 'get', mock_get)

    client = app.test_client()
    res = client.get('/api/live?profile_id=1')
    assert res.status_code == 200
    data = res.get_json()
    assert data['temperature'] == 29.4
    assert data['humidity'] == 68.0
    assert data['rainfall'] == 0.0
    assert data['pm2_5'] == 41.2
    assert data['pm2_5_category'] == 'sensitive'
    assert 'Open-Meteo.com' in data['attribution']['weather']
    assert 'CAMS via Open-Meteo.com' in data['attribution']['air_quality']

def test_live_endpoint_null_pm25_returns_null_category(tmp_path, monkeypatch):
    db_file = tmp_path / "test_live_null.db"
    app = create_app({
        'TESTING': True,
        'DATABASE_PATH': str(db_file),
        'USE_CACHE_ONLY': 0
    })

    class MockResp:
        def __init__(self, payload, ok=True):
            self._payload = payload
            self.ok = ok
        def json(self):
            return self._payload

    def mock_get(url, params=None, timeout=6):
        if 'api.open-meteo.com/v1/forecast' in url:
            return MockResp({
                'current': {
                    'time': '2026-12-18T12:00',
                    'temperature_2m': 28.0,
                    'relative_humidity_2m': 60.0,
                    'rain': 0.0
                }
            })
        return MockResp({'current': {'pm2_5': None}})

    import environment
    monkeypatch.setattr(environment.requests, 'get', mock_get)

    client = app.test_client()
    res = client.get('/api/live')
    assert res.status_code == 200
    data = res.get_json()
    assert data['pm2_5'] is None
    assert data['pm2_5_category'] is None

def test_live_endpoint_unavailable_when_cache_only(tmp_path):
    db_file = tmp_path / "test_live_offline.db"
    app = create_app({
        'TESTING': True,
        'DATABASE_PATH': str(db_file),
        'USE_CACHE_ONLY': 1
    })
    client = app.test_client()
    res = client.get('/api/live')
    assert res.status_code == 503
    data = res.get_json()
    assert data['available'] is False
    assert data['pm2_5_category'] is None

# ============================================================================
# Feature 2: Daily Risk Alert (risk_today & /api/risk) Tests
# ============================================================================

def _sample_daily_table():
    rows = []
    for i in range(1, 41):
        is_att = 1 if i <= 12 else 0
        rows.append({
            'date': f'2026-08-{i:02d}' if i <= 31 else f'2026-09-{i-31:02d}',
            'attack': is_att,
            'checked_in': 1,
            'symptom_free': 0 if is_att else 1,
            'eligible': 1,
            # Attack days median: pm25_lag1=45.0, humidity=80.0, temperature=29.0, rainfall=2.0
            'pm25_lag1': 45.0 if is_att else 18.0,
            'humidity': 80.0 if is_att else 55.0,
            'temperature': 29.0 if is_att else 25.0,
            'rainfall': 2.0 if is_att else 0.0,
        })
    return rows

def test_risk_today_not_enough_data_for_small_profile(tmp_path):
    db_file = tmp_path / "test_risk_small.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file), 'USE_CACHE_ONLY': 1})
    with app.app_context():
        res = risk_today(1, {'pm2_5': 50.0, 'humidity': 85.0, 'temperature': 30.0, 'rainfall': 0.0})
    assert res['status'] == 'not_enough_data'
    assert res['disclaimer'] == DISCLAIMER

def test_risk_today_no_alert_below_median():
    daily_table = _sample_daily_table()
    analysis_res = {
        'status': 'ok',
        'factors': [
            {'factor': 'pm25_lag1', 'label': 'PM2.5 the day before', 'verdict': 'possible higher risk'},
            {'factor': 'humidity', 'label': 'Humidity that day', 'verdict': 'possible higher risk'},
            {'factor': 'temperature', 'label': 'Temperature that day', 'verdict': 'no clear pattern'},
            {'factor': 'rainfall', 'label': 'Rainfall that day', 'verdict': 'possible lower risk'},
        ]
    }
    live = {'pm2_5': 40.0, 'humidity': 75.0, 'temperature': 35.0, 'rainfall': 10.0}
    res = risk_today(None, live, daily_table=daily_table, analysis_result=analysis_res)
    assert res['status'] == 'no_alert'
    assert res['message'] == "Today's conditions are not unusual compared with your past attack days."
    assert res['disclaimer'] == DISCLAIMER

def test_risk_today_alert_only_uses_possible_higher_risk_factors():
    daily_table = _sample_daily_table()
    analysis_res = {
        'status': 'ok',
        'factors': [
            {'factor': 'pm25_lag1', 'label': 'PM2.5 the day before', 'verdict': 'possible higher risk'},
            {'factor': 'humidity', 'label': 'Humidity that day', 'verdict': 'no clear pattern'},
            {'factor': 'temperature', 'label': 'Temperature that day', 'verdict': 'possible lower risk'},
            {'factor': 'rainfall', 'label': 'Rainfall that day', 'verdict': 'possible higher risk'},
        ]
    }
    # pm2_5 > 45.0 (triggers, proxy used), humidity > 80.0 (ignored: no clear pattern),
    # temperature > 29.0 (ignored: possible lower risk), rainfall <= 2.0 (does not trigger)
    live = {'pm2_5': 52.0, 'humidity': 92.0, 'temperature': 36.0, 'rainfall': 1.0}
    res = risk_today(None, live, daily_table=daily_table, analysis_result=analysis_res)
    assert res['status'] == 'alert'
    factor_keys = [f['factor'] for f in res['factors']]
    assert factor_keys == ['pm25_lag1']
    assert 'note' in res
    assert 'proxy' in res['note'].lower()
    assert 'possible pattern, not a cause' in res['message']
    assert res['disclaimer'] == DISCLAIMER

def test_risk_endpoint_unavailable_when_live_fails(tmp_path):
    db_file = tmp_path / "test_risk_unavail.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file), 'USE_CACHE_ONLY': 1, 'MIN_ATTACKS': 1, 'MIN_CHECKIN_DAYS': 1})
    import sqlite3
    conn = sqlite3.connect(str(db_file))
    # Insert enough synthetic attacks and checkins + cached env for status == 'ok'
    for d in range(1, 25):
        date_str = f"2026-08-{d:02d}"
        is_att = 1 if d <= 6 else 0
        if is_att:
            conn.execute("INSERT INTO attacks (profile_id, attacked_at, district) VALUES (1, ?, 'Coimbatore (synthetic)')", (f"{date_str}T14:00:00",))
        conn.execute("INSERT INTO checkins (profile_id, checkin_date, had_symptoms) VALUES (1, ?, ?)", (date_str, 1 if is_att else 0))
        conn.execute(
            "INSERT INTO environment_cache (district, observed_at, pm2_5, humidity, temperature, rainfall, source) VALUES ('Coimbatore (synthetic)', ?, ?, ?, ?, ?, 'synthetic')",
            (f"{date_str}T12:00", 40.0 if is_att else 15.0, 75.0 if is_att else 50.0, 28.0, 0.0)
        )
    # Day before day 1 for lag1
    conn.execute(
        "INSERT INTO environment_cache (district, observed_at, pm2_5, humidity, temperature, rainfall, source) VALUES ('Coimbatore (synthetic)', '2026-07-31T12:00', 35.0, 60.0, 27.0, 0.0, 'synthetic')"
    )
    conn.commit()
    conn.close()

    client = app.test_client()
    res = client.get('/api/risk?profile_id=1')
    assert res.status_code == 200
    data = res.get_json()
    assert data['status'] == 'unavailable'
    assert data['disclaimer'] == DISCLAIMER

# ============================================================================
# Feature 3: Symptom-Free Streak Tests
# ============================================================================

def test_streak_missing_day_breaks_streak():
    checkins = {
        '2026-08-01': 0,
        # 2026-08-02 missing
        '2026-08-03': 0,
        '2026-08-04': 0,
    }
    res = streak(attack_dates=set(), checkins=checkins, today_str='2026-08-04')
    assert res['current'] == 2
    assert res['best'] == 2
    assert res['today_answered'] is True
    assert res['last_checkin'] == '2026-08-04'

def test_streak_symptoms_break_streak():
    checkins = {
        '2026-08-01': 0,
        '2026-08-02': 0,
        '2026-08-03': 1,  # symptoms
        '2026-08-04': 0,
    }
    res = streak(attack_dates=set(), checkins=checkins, today_str='2026-08-04')
    assert res['current'] == 1
    assert res['best'] == 2

def test_streak_attack_breaks_even_if_checkin_says_no_symptoms():
    checkins = {
        '2026-08-01': 0,
        '2026-08-02': 0,
        '2026-08-03': 0,
        '2026-08-04': 0,
    }
    attacks = {'2026-08-03'}
    res = streak(attack_dates=attacks, checkins=checkins, today_str='2026-08-04')
    assert res['current'] == 1
    assert res['best'] == 2

def test_streak_unanswered_today_counts_from_yesterday():
    checkins = {
        '2026-08-02': 0,
        '2026-08-03': 0,
    }
    res = streak(attack_dates=set(), checkins=checkins, today_str='2026-08-04')
    assert res['today_answered'] is False
    assert res['current'] == 2
    assert res['best'] == 2

def test_streak_best_is_longest_run_in_history():
    checkins = {
        '2026-08-01': 0,
        '2026-08-02': 0,
        '2026-08-03': 0,
        '2026-08-04': 0,
        '2026-08-05': 0,
        '2026-08-06': 1,  # symptoms break 5-day streak
        '2026-08-07': 0,
        '2026-08-08': 0,
    }
    res = streak(attack_dates=set(), checkins=checkins, today_str='2026-08-08')
    assert res['current'] == 2
    assert res['best'] == 5

def test_streak_endpoint(tmp_path):
    db_file = tmp_path / "test_streak.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file)})
    client = app.test_client()
    today = datetime.now().strftime('%Y-%m-%d')
    client.post('/api/checkins', json={'profile_id': 1, 'checkin_date': today, 'had_symptoms': 0})
    res = client.get('/api/streak?profile_id=1')
    assert res.status_code == 200
    data = res.get_json()
    assert data['current'] == 1
    assert data['best'] == 1
    assert data['today_answered'] is True

    res_404 = client.get('/api/streak?profile_id=999')
    assert res_404.status_code == 404

# ============================================================================
# Feature 5: CSV Export Tests
# ============================================================================

def test_export_csv_endpoints(tmp_path):
    db_file = tmp_path / "test_export.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file), 'USE_CACHE_ONLY': 1})
    client = app.test_client()

    # Seed one attack and one check-in on profile 1
    client.post('/api/attacks', json={'profile_id': 1, 'district': 'Coimbatore', 'attacked_at': '2026-08-05T14:00:00'})
    client.post('/api/checkins', json={'profile_id': 1, 'checkin_date': '2026-08-05', 'had_symptoms': 0})

    expected_headers = {
        'attacks': ['id', 'attacked_at', 'district', 'severity', 'inhaler_used', 'logged_later'],
        'checkins': ['id', 'checkin_date', 'had_symptoms'],
        'daily': ['date', 'attack', 'checked_in', 'symptom_free', 'eligible', 'pm25_lag1', 'humidity', 'temperature', 'rainfall']
    }

    for kind, expected_cols in expected_headers.items():
        res = client.get(f'/api/export?profile_id=1&kind={kind}')
        assert res.status_code == 200
        assert res.data.startswith(b'\xef\xbb\xbf')  # UTF-8 BOM
        text = res.data.decode('utf-8-sig')
        rows = list(csv.reader(text.splitlines()))
        assert len(rows) >= 2
        assert rows[0] == expected_cols
        assert 'name' not in rows[0]
        assert not rows[-1][0].startswith('#')

    # Invalid kind -> 400
    res_bad_kind = client.get('/api/export?profile_id=1&kind=invalid')
    assert res_bad_kind.status_code == 400

    # Unknown profile -> 404
    res_bad_prof = client.get('/api/export?profile_id=999&kind=attacks')
    assert res_bad_prof.status_code == 404

# ============================================================================
# Firebase Google OAuth 2.0 Auth & Per-User Isolation Tests
# ============================================================================

def test_auth_guest_and_invalid_tokens(tmp_path):
    db_file = tmp_path / "test_auth_invalid.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file), 'FIREBASE_PROJECT_ID': ''})
    client = app.test_client()

    # Guest mode allowed without token
    res_me = client.get('/api/auth/me')
    assert res_me.status_code == 200
    assert res_me.get_json() == {'authenticated': False, 'user': None}

    # Malformed or invalid Bearer token returns 401
    res_bad_fmt = client.get('/api/auth/me', headers={'Authorization': 'Token abc'})
    assert res_bad_fmt.status_code == 401

    res_bad_tok = client.get('/api/auth/me', headers={'Authorization': 'Bearer fake-token'})
    assert res_bad_tok.status_code == 401

def test_firebase_user_profile_isolation(tmp_path):
    db_file = tmp_path / "test_auth_iso.db"

    def fake_verify(token):
        if token == 'tok-alice':
            return {'sub': 'uid-alice', 'email': 'alice@example.com', 'name': 'Alice', 'email_verified': True}
        if token == 'tok-bob':
            return {'sub': 'uid-bob', 'email': 'bob@example.com', 'name': 'Bob', 'email_verified': True}
        raise ValueError('Bad token')

    app = create_app({
        'TESTING': True,
        'DATABASE_PATH': str(db_file),
        'FIREBASE_VERIFY_FN': fake_verify
    })
    client = app.test_client()

    # Alice signs in -> auto-creates personal profile, isolated from Guest Demo profile
    r_me = client.get('/api/auth/me', headers={'Authorization': 'Bearer tok-alice'})
    assert r_me.status_code == 200
    assert r_me.get_json()['authenticated'] is True
    assert r_me.get_json()['user']['uid'] == 'uid-alice'

    r_alice_profs = client.get('/api/profiles', headers={'Authorization': 'Bearer tok-alice'})
    assert r_alice_profs.status_code == 200
    alice_profs = r_alice_profs.get_json()
    assert len(alice_profs) == 1
    assert alice_profs[0]['name'] == 'Alice'
    alice_id = alice_profs[0]['id']
    assert alice_id != 1

    # Bob signs in -> gets his own profile and cannot access Alice's profile (403)
    r_bob_profs = client.get('/api/profiles', headers={'Authorization': 'Bearer tok-bob'})
    assert r_bob_profs.status_code == 200
    assert r_bob_profs.get_json()[0]['name'] == 'Bob'

    r_bob_snooping = client.get(f'/api/attacks?profile_id={alice_id}', headers={'Authorization': 'Bearer tok-bob'})
    assert r_bob_snooping.status_code == 403

    r_bob_export = client.get(f'/api/export?profile_id={alice_id}&kind=attacks', headers={'Authorization': 'Bearer tok-bob'})
    assert r_bob_export.status_code == 403

    # Guest cannot access Alice's private profile (401)
    r_guest_snooping = client.get(f'/api/attacks?profile_id={alice_id}')
    assert r_guest_snooping.status_code == 401

    # Guest continues to see Demo profile (id=1)
    r_guest_profs = client.get('/api/profiles')
    assert r_guest_profs.status_code == 200
    assert any(p['id'] == 1 for p in r_guest_profs.get_json())
    assert all(p['id'] != alice_id for p in r_guest_profs.get_json())


def test_attack_timezone_offset_preservation(tmp_path):
    from datetime import datetime, timedelta, timezone
    db_file = tmp_path / "test_tz.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file)})
    client = app.test_client()

    ist_now = (datetime.now(timezone.utc) + timedelta(minutes=330)).replace(tzinfo=None)
    client_iso = ist_now.strftime('%Y-%m-%dT%H:%M:%S')

    # Live attack preserves client local wall-clock time and sets logged_later=0
    r_live = client.post('/api/attacks', json={
        'profile_id': 1,
        'district': 'Coimbatore',
        'attacked_at': client_iso,
        'live': True,
        'tz_offset_minutes': 330,
    })
    assert r_live.status_code == 201
    d_live = r_live.get_json()
    assert d_live['attacked_at'] == client_iso
    assert d_live['logged_later'] == 0

    # Past attack logged 10 minutes ago in IST (ahead of UTC!) succeeds
    past_ist = (ist_now - timedelta(minutes=10)).strftime('%Y-%m-%dT%H:%M:%S')
    r_past = client.post('/api/attacks', json={
        'profile_id': 1,
        'district': 'Coimbatore',
        'attacked_at': past_ist,
        'live': False,
        'tz_offset_minutes': 330,
    })
    assert r_past.status_code == 201
    d_past = r_past.get_json()
    assert d_past['attacked_at'] == past_ist
    assert d_past['logged_later'] == 1

    # Future attack relative to client timezone still fails with 400
    future_ist = (ist_now + timedelta(minutes=30)).strftime('%Y-%m-%dT%H:%M:%S')
    r_fut = client.post('/api/attacks', json={
        'profile_id': 1,
        'district': 'Coimbatore',
        'attacked_at': future_ist,
        'live': False,
        'tz_offset_minutes': 330,
    })
    assert r_fut.status_code == 400


def test_demo_patterns_and_demo_report_endpoints(tmp_path):
    db_file = tmp_path / "test_demo_endpoints.db"
    app = create_app({'TESTING': True, 'DATABASE_PATH': str(db_file)})
    client = app.test_client()

    # Personal profile stays at not_enough_data (0 attacks / 0 check-ins)
    r_personal = client.get('/api/patterns?profile_id=1')
    assert r_personal.status_code == 200
    assert r_personal.get_json()['status'] == 'not_enough_data'

    # Optional demo pattern analysis runs on synthetic dataset without mutating personal DB
    r_demo = client.get('/api/demo/patterns')
    assert r_demo.status_code == 200
    d_demo = r_demo.get_json()
    assert d_demo['status'] == 'ok'
    assert d_demo['is_demo'] is True
    assert d_demo['n_attack_days'] == 16
    assert d_demo['n_checkin_days'] == 75
    assert 'not a cause' in d_demo['confidence_note'].lower()
    assert len(d_demo['factors']) == 4

    # Personal profile STILL untouched after demo endpoint call
    r_personal_after = client.get('/api/patterns?profile_id=1')
    assert r_personal_after.status_code == 200
    assert r_personal_after.get_json()['n_attack_days'] == 0

    # Optional demo PDF report downloads clean PDF bytes
    r_pdf = client.get('/api/demo/report?tz_offset=330')
    assert r_pdf.status_code == 200
    assert r_pdf.mimetype == 'application/pdf'
    assert r_pdf.data.startswith(b'%PDF-')
