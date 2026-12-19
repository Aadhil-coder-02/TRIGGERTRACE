import os
# Limit BLAS/OpenMP thread pools on constrained single-CPU hosts before importing numpy/sklearn
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
os.environ.setdefault('MKL_NUM_THREADS', '1')
os.environ.setdefault('NUMEXPR_NUM_THREADS', '1')

import sqlite3
import tempfile
from pathlib import Path
from flask import Flask, g, send_from_directory, render_template_string, current_app
from flask_cors import CORS
from dotenv import load_dotenv

# Load .env from project root
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / '.env')

def get_db(db_path=None):
    if 'db' not in g:
        if db_path is None:
            db_path = current_app.config['DATABASE_PATH']
        g.db = sqlite3.connect(db_path)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON;")
    return g.db

def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()

def _writable_fallback_dir():
    return '/tmp' if os.path.exists('/tmp') else tempfile.gettempdir()

def init_db(app):
    db_path = app.config['DATABASE_PATH']
    try:
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
    except OSError:
        db_path = os.path.join(_writable_fallback_dir(), 'triggertrace.db')
        app.config['DATABASE_PATH'] = db_path
        os.makedirs(os.path.dirname(db_path), exist_ok=True)

    try:
        conn = sqlite3.connect(db_path)
    except sqlite3.OperationalError:
        db_path = os.path.join(_writable_fallback_dir(), 'triggertrace.db')
        app.config['DATABASE_PATH'] = db_path
        conn = sqlite3.connect(db_path)

    conn.execute("PRAGMA foreign_keys = ON;")
    schema_file = Path(__file__).resolve().parent / 'schema.sql'
    with open(schema_file, 'r', encoding='utf-8') as f:
        conn.executescript(f.read())

    cur = conn.cursor()

    # Ensure firebase_uid column exists on pre-existing databases
    cur.execute("PRAGMA table_info(profiles)")
    cols = {row[1] for row in cur.fetchall()}
    if 'firebase_uid' not in cols:
        cur.execute("ALTER TABLE profiles ADD COLUMN firebase_uid TEXT")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_profiles_firebase_uid ON profiles(firebase_uid)")
    conn.commit()

    # Insert default profile if table is empty
    cur.execute("SELECT COUNT(*) as count FROM profiles")
    if cur.fetchone()[0] == 0:
        cur.execute(
            "INSERT INTO profiles (id, name, role, district, firebase_uid) VALUES (1, 'Demo user', 'self', ?, NULL)",
            (app.config['DEFAULT_DISTRICT'],)
        )
        conn.commit()
    conn.close()

def create_app(test_config=None):
    app = Flask(__name__)
    base_dir = Path(__file__).resolve().parent

    raw_db_path = os.getenv('DATABASE_PATH', 'instance/triggertrace.db')
    if not os.path.isabs(raw_db_path):
        db_path = str((base_dir / raw_db_path).resolve())
    else:
        db_path = raw_db_path

    raw_cache_dir = os.getenv('CACHE_DIR', '../data/cache')
    if not os.path.isabs(raw_cache_dir):
        cache_dir = str((base_dir / raw_cache_dir).resolve())
    else:
        cache_dir = raw_cache_dir

    try:
        os.makedirs(cache_dir, exist_ok=True)
    except OSError:
        cache_dir = os.path.join(_writable_fallback_dir(), 'cache')
        try:
            os.makedirs(cache_dir, exist_ok=True)
        except OSError:
            pass

    app.config.from_mapping(
        SECRET_KEY=os.getenv('SECRET_KEY', 'dev-secret-key-triggertrace'),
        PORT=int(os.getenv('PORT', 8000)),
        DATABASE_PATH=db_path,
        DEFAULT_DISTRICT=os.getenv('DEFAULT_DISTRICT', 'Coimbatore'),
        DEFAULT_LATITUDE=float(os.getenv('DEFAULT_LATITUDE', 11.0168)),
        DEFAULT_LONGITUDE=float(os.getenv('DEFAULT_LONGITUDE', 76.9558)),
        USE_CACHE_ONLY=int(os.getenv('USE_CACHE_ONLY', 0)),
        CACHE_DIR=cache_dir,
        MIN_ATTACKS=int(os.getenv('MIN_ATTACKS', 10)),
        MIN_CHECKIN_DAYS=int(os.getenv('MIN_CHECKIN_DAYS', 30)),
        BOOTSTRAP_RESAMPLES=int(os.getenv('BOOTSTRAP_RESAMPLES', 500)),
        CORS_ORIGINS=[origin.strip() for origin in os.getenv('CORS_ORIGINS', 'http://localhost:5173,http://localhost:8000').split(',')],
        DATA_LABEL=os.getenv('DATA_LABEL', 'Synthetic demo data'),
        FIREBASE_PROJECT_ID=os.getenv('FIREBASE_PROJECT_ID', '')
    )

    if test_config:
        app.config.update(test_config)

    from auth import authenticate_request

    @app.before_request
    def set_app_context():
        g.app = app
        return authenticate_request()

    app.teardown_appcontext(close_db)

    # Initialize tables and default seed
    init_db(app)

    # Register API blueprint
    from api import api as api_blueprint
    app.register_blueprint(api_blueprint, url_prefix='/api')

    # Configure CORS (allow Authorization header for Firebase ID tokens)
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config['CORS_ORIGINS'],
                "allow_headers": ["Content-Type", "Authorization"]
            }
        }
    )

    # Serve built frontend from ../frontend/dist
    frontend_dist = (base_dir / '../frontend/dist').resolve()

    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        if path.startswith('api'):
            return {"error": "Not found"}, 404
        if frontend_dist.exists():
            target = frontend_dist / path
            if path and target.exists() and not target.is_dir():
                return send_from_directory(str(frontend_dist), path)
            index_file = frontend_dist / 'index.html'
            if index_file.exists():
                return send_from_directory(str(frontend_dist), 'index.html')
        return render_template_string(
            "<!doctype html><html><body><h2>Frontend not built yet.</h2>"
            "<p>Please run <code>npm run build</code> in the <code>frontend/</code> directory.</p></body></html>"
        ), 200

    # Pre-warm deterministic demo analysis on Render boot before health checks begin
    if not app.config.get('TESTING') and os.environ.get('RENDER'):
        try:
            from demo_data import get_demo_analysis
            get_demo_analysis(bootstrap_resamples=app.config.get('BOOTSTRAP_RESAMPLES', 200))
        except Exception:
            pass

    return app

app = create_app()

if __name__ == '__main__':
    port = app.config['PORT']
    print(f"TriggerTrace backend listening on http://0.0.0.0:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)
