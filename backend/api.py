import csv
import io
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify, g, send_file, current_app
from auth import get_current_uid, get_authorized_profile

api = Blueprint('api', __name__)

def get_db():
    if 'db' not in g:
        from app import get_db as app_get_db
        return app_get_db()
    return g.db

def dict_from_row(row):
    return dict(row) if row else None

def _client_now(data=None):
    """Return local wall-clock datetime using tz_offset_minutes / ?tz_offset=..., defaulting to server local time."""
    raw_offset = None
    if isinstance(data, dict) and data.get('tz_offset_minutes') is not None:
        raw_offset = data.get('tz_offset_minutes')
    elif request.args.get('tz_offset') is not None:
        raw_offset = request.args.get('tz_offset')

    if raw_offset is not None:
        try:
            offset_mins = int(raw_offset)
            if -720 <= offset_mins <= 840:
                return (datetime.now(timezone.utc) + timedelta(minutes=offset_mins)).replace(tzinfo=None)
        except (TypeError, ValueError):
            pass
    return datetime.now()

# // ---- Health & Auth ----
@api.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

@api.route('/auth/me', methods=['GET'])
def auth_me():
    user = getattr(g, 'firebase_user', None)
    return jsonify({
        "authenticated": bool(user),
        "user": user
    })

# // ---- Profiles ----
@api.route('/profiles', methods=['GET'])
def get_profiles():
    db = get_db()
    cur = db.cursor()
    uid = get_current_uid()

    if uid is not None:
        cur.execute(
            "SELECT id, name, role, district, created_at FROM profiles WHERE firebase_uid = ? ORDER BY id ASC",
            (uid,)
        )
        rows = cur.fetchall()
        if not rows:
            # Auto-create first profile for newly signed-in Google/Firebase user
            user = getattr(g, 'firebase_user', {}) or {}
            default_name = (user.get('name') or user.get('email') or 'My profile').strip()
            default_district = current_app.config.get('DEFAULT_DISTRICT', 'Coimbatore')
            cur.execute(
                "INSERT INTO profiles (name, role, district, firebase_uid) VALUES (?, 'self', ?, ?)",
                (default_name, default_district, uid)
            )
            db.commit()
            cur.execute(
                "SELECT id, name, role, district, created_at FROM profiles WHERE firebase_uid = ? ORDER BY id ASC",
                (uid,)
            )
            rows = cur.fetchall()
    else:
        cur.execute(
            "SELECT id, name, role, district, created_at FROM profiles WHERE firebase_uid IS NULL ORDER BY id ASC"
        )
        rows = cur.fetchall()

    return jsonify([dict_from_row(r) for r in rows])

@api.route('/profiles', methods=['POST'])
def create_profile():
    data = request.get_json(silent=True) or {}
    name = data.get('name')
    if not name or not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Profile name is required"}), 400

    role = data.get('role', 'self')
    if role not in ('self', 'caregiver'):
        return jsonify({"error": "Role must be 'self' or 'caregiver'"}), 400

    district = data.get('district') or None
    uid = get_current_uid()

    db = get_db()
    cur = db.cursor()
    cur.execute(
        "INSERT INTO profiles (name, role, district, firebase_uid) VALUES (?, ?, ?, ?)",
        (name.strip(), role, district, uid)
    )
    db.commit()
    new_id = cur.lastrowid
    cur.execute("SELECT id, name, role, district, created_at FROM profiles WHERE id = ?", (new_id,))
    profile = cur.fetchone()
    return jsonify(dict_from_row(profile)), 201

@api.route('/profiles/<int:profile_id>', methods=['PATCH'])
def update_profile(profile_id):
    db = get_db()
    profile, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    data = request.get_json(silent=True) or {}
    name = data.get('name', profile['name'])
    role = data.get('role', profile['role'])
    district = data.get('district', profile['district'])

    if role not in ('self', 'caregiver'):
        return jsonify({"error": "Role must be 'self' or 'caregiver'"}), 400

    cur = db.cursor()
    cur.execute(
        "UPDATE profiles SET name = ?, role = ?, district = ? WHERE id = ?",
        (name, role, district, profile_id)
    )
    db.commit()
    cur.execute("SELECT id, name, role, district, created_at FROM profiles WHERE id = ?", (profile_id,))
    updated = cur.fetchone()
    return jsonify(dict_from_row(updated))

@api.route('/profiles/<int:profile_id>/data', methods=['DELETE'])
def delete_profile_data(profile_id):
    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    cur = db.cursor()
    cur.execute("DELETE FROM attacks WHERE profile_id = ?", (profile_id,))
    cur.execute("DELETE FROM checkins WHERE profile_id = ?", (profile_id,))
    db.commit()
    return jsonify({"deleted": True})

@api.route('/profiles/<int:profile_id>', methods=['DELETE'])
def delete_profile(profile_id):
    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    cur = db.cursor()
    cur.execute("DELETE FROM profiles WHERE id = ?", (profile_id,))
    db.commit()
    return jsonify({"deleted": True})

# // ---- Attacks ----
@api.route('/attacks', methods=['POST'])
def log_attack():
    data = request.get_json(silent=True) or {}
    profile_id = data.get('profile_id', 1)
    district = data.get('district')
    if not district:
        return jsonify({"error": "District is required"}), 400

    attacked_at_raw = data.get('attacked_at')
    live = bool(data.get('live', False))

    now = _client_now(data)
    att_dt = None
    if attacked_at_raw:
        try:
            # support ISO formats with or without seconds
            att_dt = datetime.fromisoformat(str(attacked_at_raw).replace('Z', ''))
            if att_dt.tzinfo is not None:
                att_dt = att_dt.replace(tzinfo=None)
        except ValueError:
            return jsonify({"error": "Invalid attacked_at date format"}), 400

    if live or not att_dt:
        if att_dt and att_dt <= now + timedelta(minutes=5):
            attacked_at = att_dt.strftime('%Y-%m-%dT%H:%M:%S')
        else:
            attacked_at = now.strftime('%Y-%m-%dT%H:%M:%S')
        logged_later = 0
    else:
        # User specified an attack time in the past
        if att_dt > now + timedelta(minutes=2):
            return jsonify({"error": "Cannot log an attack in the future"}), 400

        attacked_at = att_dt.strftime('%Y-%m-%dT%H:%M:%S')
        logged_later = 1

    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO attacks (profile_id, attacked_at, district, logged_later)
        VALUES (?, ?, ?, ?)
        """,
        (profile_id, attacked_at, district, logged_later)
    )
    db.commit()
    attack_id = cur.lastrowid
    cur.execute("SELECT * FROM attacks WHERE id = ?", (attack_id,))
    new_attack = cur.fetchone()
    return jsonify(dict_from_row(new_attack)), 201

@api.route('/attacks/<int:attack_id>', methods=['PATCH'])
def update_attack(attack_id):
    data = request.get_json(silent=True) or {}
    db = get_db()
    cur = db.cursor()
    cur.execute("SELECT * FROM attacks WHERE id = ?", (attack_id,))
    attack = cur.fetchone()
    if not attack:
        return jsonify({"error": "Attack not found"}), 404

    _, err = get_authorized_profile(attack['profile_id'], db)
    if err:
        return err

    severity = data.get('severity', attack['severity'])
    if severity is not None and severity not in ('mild', 'moderate', 'severe'):
        return jsonify({"error": "Severity must be 'mild', 'moderate', or 'severe'"}), 400

    inhaler_used = data.get('inhaler_used', attack['inhaler_used'])
    if inhaler_used is not None:
        if isinstance(inhaler_used, bool):
            inhaler_used = 1 if inhaler_used else 0
        elif inhaler_used not in (0, 1):
            return jsonify({"error": "inhaler_used must be boolean or 0/1"}), 400

    cur.execute(
        "UPDATE attacks SET severity = ?, inhaler_used = ? WHERE id = ?",
        (severity, inhaler_used, attack_id)
    )
    db.commit()
    cur.execute("SELECT * FROM attacks WHERE id = ?", (attack_id,))
    return jsonify(dict_from_row(cur.fetchone()))

@api.route('/attacks', methods=['GET'])
def get_attacks():
    profile_id = request.args.get('profile_id', type=int)
    db = get_db()
    cur = db.cursor()
    if profile_id:
        _, err = get_authorized_profile(profile_id, db)
        if err:
            return err
        cur.execute(
            "SELECT * FROM attacks WHERE profile_id = ? ORDER BY attacked_at DESC, id DESC",
            (profile_id,)
        )
    else:
        uid = get_current_uid()
        if uid is not None:
            cur.execute(
                """
                SELECT a.* FROM attacks a
                JOIN profiles p ON p.id = a.profile_id
                WHERE p.firebase_uid = ?
                ORDER BY a.attacked_at DESC, a.id DESC
                """,
                (uid,)
            )
        else:
            cur.execute(
                """
                SELECT a.* FROM attacks a
                JOIN profiles p ON p.id = a.profile_id
                WHERE p.firebase_uid IS NULL
                ORDER BY a.attacked_at DESC, a.id DESC
                """
            )
    rows = cur.fetchall()
    return jsonify([dict_from_row(r) for r in rows])

# // ---- Check-ins ----
@api.route('/checkins', methods=['POST'])
def save_checkin():
    data = request.get_json(silent=True) or {}
    profile_id = data.get('profile_id', 1)
    if 'had_symptoms' not in data:
        return jsonify({"error": "had_symptoms is required"}), 400

    had_symptoms = data.get('had_symptoms')
    if isinstance(had_symptoms, bool):
        had_symptoms = 1 if had_symptoms else 0
    elif had_symptoms not in (0, 1):
        return jsonify({"error": "had_symptoms must be boolean or 0/1"}), 400

    checkin_date = data.get('checkin_date')
    if not checkin_date:
        checkin_date = _client_now(data).strftime('%Y-%m-%d')
    else:
        # validate format
        try:
            datetime.strptime(checkin_date, '%Y-%m-%d')
        except ValueError:
            return jsonify({"error": "checkin_date must be in YYYY-MM-DD format"}), 400

    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO checkins (profile_id, checkin_date, had_symptoms)
        VALUES (?, ?, ?)
        ON CONFLICT(profile_id, checkin_date) DO UPDATE SET
            had_symptoms = excluded.had_symptoms,
            created_at = CURRENT_TIMESTAMP
        """,
        (profile_id, checkin_date, had_symptoms)
    )
    db.commit()

    cur.execute(
        "SELECT * FROM checkins WHERE profile_id = ? AND checkin_date = ?",
        (profile_id, checkin_date)
    )
    return jsonify(dict_from_row(cur.fetchone())), 201

@api.route('/checkins', methods=['GET'])
def get_checkins():
    profile_id = request.args.get('profile_id', type=int)
    from_date = request.args.get('from')
    to_date = request.args.get('to')

    db = get_db()
    cur = db.cursor()
    if profile_id:
        _, err = get_authorized_profile(profile_id, db)
        if err:
            return err

    query = """
        SELECT c.* FROM checkins c
        JOIN profiles p ON p.id = c.profile_id
        WHERE 1=1
    """
    params = []

    if profile_id:
        query += " AND c.profile_id = ?"
        params.append(profile_id)
    else:
        uid = get_current_uid()
        if uid is not None:
            query += " AND p.firebase_uid = ?"
            params.append(uid)
        else:
            query += " AND p.firebase_uid IS NULL"

    if from_date:
        query += " AND c.checkin_date >= ?"
        params.append(from_date)
    if to_date:
        query += " AND c.checkin_date <= ?"
        params.append(to_date)

    query += " ORDER BY c.checkin_date DESC"

    cur.execute(query, params)
    rows = cur.fetchall()
    return jsonify([dict_from_row(r) for r in rows])

# // ---- Patterns ----
@api.route('/patterns', methods=['GET'])
def get_patterns():
    profile_id = request.args.get('profile_id', default=1, type=int)
    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err
    from analysis import run_analysis
    res = run_analysis(profile_id=profile_id)
    return jsonify(res)

@api.route('/demo/patterns', methods=['GET'])
def get_demo_patterns():
    from analysis import run_analysis
    from demo_data import get_demo_dataset

    ds = get_demo_dataset()
    bootstrap_resamples = current_app.config.get('BOOTSTRAP_RESAMPLES', 200) if current_app else 200
    res = run_analysis(daily_table=ds['daily_table'], bootstrap_resamples=bootstrap_resamples)
    res['is_demo'] = True
    res['demo_label'] = 'Synthetic demo dataset (Coimbatore, 90 days)'
    return jsonify(res)

# // ---- Report ----
@api.route('/report', methods=['GET'])
def get_report():
    profile_id = request.args.get('profile_id', default=1, type=int)
    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err
    from report import build_report_pdf
    prep_dt = _client_now() if request.args.get('tz_offset') is not None else None
    pdf_bytes = build_report_pdf(profile_id, prep_dt=prep_dt)
    if pdf_bytes is None:
        return jsonify({"error": "Profile not found"}), 404

    return send_file(
        io.BytesIO(pdf_bytes),
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f"triggertrace_summary_profile_{profile_id}.pdf"
    )

@api.route('/demo/report', methods=['GET'])
def get_demo_report():
    from report import build_demo_report_pdf
    prep_dt = _client_now() if request.args.get('tz_offset') is not None else None
    pdf_bytes = build_demo_report_pdf(prep_dt=prep_dt)

    return send_file(
        io.BytesIO(pdf_bytes),
        mimetype='application/pdf',
        as_attachment=True,
        download_name="triggertrace_demo_summary.pdf"
    )

# // ---- Live Air Quality & Weather ----
def _resolve_district_for_request():
    district = request.args.get('district')
    if district:
        return district.strip(), None
    profile_id = request.args.get('profile_id', type=int)
    if profile_id is not None:
        db = get_db()
        prof, err = get_authorized_profile(profile_id, db)
        if err:
            return None, err
        if prof and prof['district']:
            return prof['district'], None
    return current_app.config.get('DEFAULT_DISTRICT', 'Coimbatore'), None

@api.route('/live', methods=['GET'])
def get_live():
    district, err = _resolve_district_for_request()
    if err:
        return err
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)

    from environment import get_live_conditions
    live_data = get_live_conditions(district=district, lat=lat, lon=lon)
    if live_data is None:
        return jsonify({
            "error": "Live data unavailable",
            "available": False,
            "pm2_5": None,
            "pm2_5_category": None
        }), 503

    return jsonify(live_data)

# // ---- Daily Risk Alert (Non-Diagnostic) ----
@api.route('/risk', methods=['GET'])
def get_risk():
    profile_id = request.args.get('profile_id', default=1, type=int)
    db = get_db()
    prof, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    district = prof['district'] or current_app.config.get('DEFAULT_DISTRICT', 'Coimbatore')

    from environment import get_live_conditions
    from analysis import risk_today
    live_data = get_live_conditions(district=district)
    res = risk_today(profile_id, live_data)
    return jsonify(res)

# // ---- Symptom-Free Streak ----
@api.route('/streak', methods=['GET'])
def get_streak():
    profile_id = request.args.get('profile_id', default=1, type=int)
    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err

    from analysis import streak
    today_str = _client_now().strftime('%Y-%m-%d') if request.args.get('tz_offset') is not None else None
    return jsonify(streak(profile_id=profile_id, today_str=today_str))

# // ---- CSV Export ----
@api.route('/export', methods=['GET'])
def export_csv():
    profile_id = request.args.get('profile_id', default=1, type=int)
    kind = (request.args.get('kind') or '').strip()

    if kind not in ('attacks', 'checkins', 'daily'):
        return jsonify({"error": "Invalid export kind. Must be 'attacks', 'checkins', or 'daily'."}), 400

    db = get_db()
    _, err = get_authorized_profile(profile_id, db)
    if err:
        return err
    cur = db.cursor()

    output = io.StringIO(newline='')
    writer = csv.writer(output)

    if kind == 'attacks':
        cols = ['id', 'attacked_at', 'district', 'severity', 'inhaler_used', 'logged_later']
        writer.writerow(cols)
        cur.execute(
            """
            SELECT id, attacked_at, district, severity, inhaler_used, logged_later
            FROM attacks
            WHERE profile_id = ?
            ORDER BY attacked_at DESC, id DESC
            """,
            (profile_id,)
        )
        for row in cur.fetchall():
            writer.writerow([row[c] for c in cols])
    elif kind == 'checkins':
        cols = ['id', 'checkin_date', 'had_symptoms']
        writer.writerow(cols)
        cur.execute(
            """
            SELECT id, checkin_date, had_symptoms
            FROM checkins
            WHERE profile_id = ?
            ORDER BY checkin_date DESC
            """,
            (profile_id,)
        )
        for row in cur.fetchall():
            writer.writerow([row[c] for c in cols])
    else:  # daily
        cols = ['date', 'attack', 'checked_in', 'symptom_free', 'eligible', 'pm25_lag1', 'humidity', 'temperature', 'rainfall']
        writer.writerow(cols)
        from analysis import build_daily_table
        rows = build_daily_table(profile_id)
        for row in rows:
            writer.writerow([row.get(c) for c in cols])

    csv_bytes = output.getvalue().encode('utf-8-sig')
    return send_file(
        io.BytesIO(csv_bytes),
        mimetype='text/csv; charset=utf-8',
        as_attachment=True,
        download_name=f"triggertrace_{kind}_profile_{profile_id}.csv"
    )
