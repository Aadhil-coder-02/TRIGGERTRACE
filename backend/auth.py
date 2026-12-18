import os
from flask import request, jsonify, g, current_app
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

_GOOGLE_REQUEST = google_requests.Request()


def verify_firebase_id_token(token):
    """
    Verifies a Firebase ID token (issued by Firebase Auth via Google OAuth 2.0)
    against Google's Firebase public X.509 certificates.
    Returns normalized user dict: {uid, email, name, picture, email_verified}.
    Raises ValueError on invalid, expired, or unconfigured tokens.
    """
    if not token or not isinstance(token, str):
        raise ValueError("Missing authentication token")

    custom_verifier = current_app.config.get('FIREBASE_VERIFY_FN') if current_app else None
    if callable(custom_verifier):
        claims = custom_verifier(token)
    else:
        project_id = (
            (current_app.config.get('FIREBASE_PROJECT_ID') if current_app else None)
            or os.getenv('FIREBASE_PROJECT_ID', '')
        ).strip()
        if not project_id:
            raise ValueError("FIREBASE_PROJECT_ID is not configured on the server")
        claims = google_id_token.verify_firebase_token(
            token,
            _GOOGLE_REQUEST,
            audience=project_id
        )

    if not claims:
        raise ValueError("Invalid authentication token")

    uid = claims.get('user_id') or claims.get('sub')
    if not uid:
        raise ValueError("Token missing subject UID")

    return {
        "uid": uid,
        "email": claims.get('email'),
        "name": claims.get('name'),
        "picture": claims.get('picture'),
        "email_verified": bool(claims.get('email_verified', False))
    }


def authenticate_request():
    """
    Flask before_request hook for /api/* routes.
    - If Authorization: Bearer <token> is provided, verifies it strictly (401 on failure)
      and sets g.firebase_user = {...}.
    - If no Authorization header is present, allows Guest / Demo mode (g.firebase_user = None).
    """
    g.firebase_user = None

    if request.method == 'OPTIONS' or not request.path.startswith('/api'):
        return None

    auth_header = request.headers.get('Authorization', '').strip()
    if not auth_header:
        return None

    if not auth_header.lower().startswith('bearer '):
        return jsonify({"error": "Invalid Authorization header format. Expected Bearer token."}), 401

    token = auth_header[7:].strip()
    if not token:
        return jsonify({"error": "Empty Bearer token."}), 401

    try:
        g.firebase_user = verify_firebase_id_token(token)
    except Exception as e:
        return jsonify({"error": f"Invalid or expired authentication token: {e}"}), 401

    return None


def get_current_uid():
    user = getattr(g, 'firebase_user', None)
    return user['uid'] if user else None


def get_authorized_profile(profile_id, db):
    """
    Fetches profile by id and verifies ownership:
    - Authenticated user (uid set): profile.firebase_uid must match uid.
    - Guest/Demo (uid is None): profile.firebase_uid must be NULL.
    Returns (profile_row, error_response_tuple_or_None).
    """
    cur = db.cursor()
    cur.execute(
        "SELECT id, name, role, district, firebase_uid, created_at FROM profiles WHERE id = ?",
        (profile_id,)
    )
    profile = cur.fetchone()
    if not profile:
        return None, (jsonify({"error": "Profile not found"}), 404)

    uid = get_current_uid()
    owner_uid = profile['firebase_uid']

    if uid is not None:
        if owner_uid != uid:
            return None, (jsonify({"error": "Forbidden: profile belongs to another account"}), 403)
    else:
        if owner_uid is not None:
            return None, (jsonify({"error": "Authentication required to access this profile"}), 401)

    return profile, None
