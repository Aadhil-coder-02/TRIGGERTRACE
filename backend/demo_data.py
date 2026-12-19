import csv
from datetime import datetime, timedelta
from pathlib import Path
import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent
DAILY_CSV = ROOT_DIR / 'data' / 'synthetic_sample.csv'
DEMO_DISTRICT = 'Coimbatore (synthetic)'
_DEMO_DATASET_CACHE = None
_DEMO_ANALYSIS_CACHE = {}


def _fallback_synthetic_rows():
    """Deterministic fallback matching data/demo.py if synthetic_sample.csv is absent."""
    rng = np.random.default_rng(42)
    start_dt = datetime(2026, 8, 1)
    days = 90
    daily_t_base = 27.0 + 2.0 * np.sin(np.linspace(0, 1.5 * np.pi, days)) + rng.normal(0, 0.6, days)
    daily_h_base = 62.0 + 9.0 * np.cos(np.linspace(0, 1.5 * np.pi, days)) + rng.normal(0, 1.8, days)
    daily_p_base = 35.0 + 7.0 * np.sin(np.linspace(0, 3.0 * np.pi, days)) + rng.normal(0, 2.5, days)

    rain_rng = np.random.default_rng(1)
    daily_rain_event = rain_rng.random(days) < 0.15
    daily_rain_amount = np.where(daily_rain_event, rain_rng.exponential(2.0, days), 0.0)

    daily_rows = []
    for d in range(days):
        date_str = (start_dt + timedelta(days=d)).strftime('%Y-%m-%d')
        t_base, h_base, p_base, rain_tot = daily_t_base[d], daily_h_base[d], daily_p_base[d], daily_rain_amount[d]
        h_t, h_h, h_p, h_r = [], [], [], []
        for h in range(24):
            temp = round(float(t_base + 3.8 * np.sin(np.pi * (h - 8) / 12.0) + rng.normal(0, 0.2)), 1)
            hum = round(float(np.clip(h_base - 10.0 * np.sin(np.pi * (h - 8) / 12.0) + rng.normal(0, 0.5), 25.0, 95.0)), 1)
            rush = 6.0 * (np.exp(-0.5 * ((h - 8) / 2.0) ** 2) + np.exp(-0.5 * ((h - 20) / 2.0) ** 2))
            pm = round(float(max(8.0, p_base + rush + rng.normal(0, 1.0))), 1)
            rain_h = round(float(rain_tot / 3.0 if (15 <= h <= 17 and rain_tot > 0) else 0.0), 1)
            h_t.append(temp)
            h_h.append(hum)
            h_p.append(pm)
            h_r.append(rain_h)
        daily_rows.append({
            'date': date_str,
            'pm2_5': str(round(float(np.mean(h_p)), 1)),
            'humidity': str(round(float(np.mean(h_h)), 1)),
            'temperature': str(round(float(np.mean(h_t)), 1)),
            'rainfall': str(round(float(np.sum(h_r)), 1)),
        })

    yesterday_pm2_5 = 35.0
    logits = []
    for d in range(days):
        h_val = float(daily_rows[d]['humidity'])
        p_val = float(daily_rows[d]['pm2_5'])
        logits.append(-1.4 + 0.015 * (yesterday_pm2_5 - 35.0) + 0.035 * (h_val - 60.0))
        yesterday_pm2_5 = p_val

    scores = np.array(logits) + rng.normal(0, 0.35, days)
    attack_indices = set(np.argsort(scores)[-16:])
    checkin_indices = set(np.argsort(rng.random(days))[-75:])
    att_in_chk = list(checkin_indices & attack_indices)
    att_not_chk = list(attack_indices - checkin_indices)
    while len(att_in_chk) > 12:
        checkin_indices.remove(att_in_chk.pop())
        non_cand = [i for i in range(days) if i not in checkin_indices and i not in attack_indices]
        checkin_indices.add(non_cand[0])
    while len(att_in_chk) < 12:
        checkin_indices.add(att_not_chk.pop())
        cand = [i for i in checkin_indices if i not in attack_indices]
        checkin_indices.remove(cand[0])
        att_in_chk.append(att_in_chk[0] if att_in_chk else 0)

    non_att_chk_days = sorted([i for i in checkin_indices if i not in attack_indices])
    symptom_days = set(non_att_chk_days[:2])
    for d in range(days):
        is_att = 1 if d in attack_indices else 0
        is_chk = 1 if d in checkin_indices else 0
        daily_rows[d]['attack'] = str(is_att)
        daily_rows[d]['checked_in'] = str(is_chk)
        daily_rows[d]['had_symptoms'] = '1' if (is_chk and (is_att or d in symptom_days)) else ('0' if is_chk else '')
    return daily_rows


def get_demo_dataset():
    """Load the synthetic 90-day Coimbatore dataset strictly in memory without touching the database."""
    global _DEMO_DATASET_CACHE
    if _DEMO_DATASET_CACHE is not None:
        return _DEMO_DATASET_CACHE

    if DAILY_CSV.exists():
        with open(DAILY_CSV, 'r', encoding='utf-8') as f:
            raw_rows = list(csv.DictReader(f))
    else:
        raw_rows = _fallback_synthetic_rows()

    attack_dates = set()
    checkins = {}
    env_daily = {}
    attacks = []
    severity_cycle = ['mild', 'moderate', 'severe']

    for row in raw_rows:
        date_str = row['date']
        env_daily[date_str] = {
            'pm2_5': float(row['pm2_5']) if row['pm2_5'] != '' else None,
            'humidity': float(row['humidity']) if row['humidity'] != '' else None,
            'temperature': float(row['temperature']) if row['temperature'] != '' else None,
            'rainfall': float(row['rainfall']) if row['rainfall'] != '' else None,
        }
        if int(row['attack']) == 1:
            attack_dates.add(date_str)
            severity = severity_cycle[len(attacks) % 3]
            attacks.append({
                'attacked_at': f"{date_str}T14:00:00",
                'severity': severity,
                'inhaler_used': 0 if severity == 'mild' else 1,
                'logged_later': 0,
            })
        if int(row['checked_in']) == 1 and row['had_symptoms'] != '':
            checkins[date_str] = int(row['had_symptoms'])

    from analysis import make_daily_table
    daily_table = make_daily_table(attack_dates, checkins, env_daily)
    recent_attacks = list(reversed(attacks))[:15]

    _DEMO_DATASET_CACHE = {
        'profile': {
            'id': 0,
            'name': 'Demo Sample (Synthetic)',
            'role': 'demo',
            'district': DEMO_DISTRICT,
        },
        'daily_table': daily_table,
        'total_attacks': len(attacks),
        'recent_attacks': recent_attacks,
    }
    return _DEMO_DATASET_CACHE


def get_demo_analysis(bootstrap_resamples=200):
    """Run and cache deterministic pattern analysis for the synthetic 90-day dataset."""
    if bootstrap_resamples not in _DEMO_ANALYSIS_CACHE:
        from analysis import run_analysis
        ds = get_demo_dataset()
        _DEMO_ANALYSIS_CACHE[bootstrap_resamples] = run_analysis(
            daily_table=ds['daily_table'],
            bootstrap_resamples=bootstrap_resamples,
        )
    return dict(_DEMO_ANALYSIS_CACHE[bootstrap_resamples])
