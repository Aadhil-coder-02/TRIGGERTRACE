# TriggerTrace

A health-support Progressive Web Application (PWA) designed to record asthma flare-ups alongside local atmospheric and environmental readings (PM2.5, humidity, temperature, and rainfall). Over time, the system performs multivariable logistic regression and bootstrap uncertainty analysis to uncover possible environmental patterns without providing medical diagnosis or treatment advice.

---

## Safety and Clinical Boundary Notice

> **Important**: TriggerTrace is an educational and analytical research prototype.
> - It does not provide medical diagnoses or prescribe treatment plans.
> - Statistical associations represent possible patterns, not proven causal relationships.
> - In an acute or severe emergency, always utilize emergency medication and contact local healthcare or emergency services immediately.

---

## Architecture Overview

- **Backend**: Python 3.10+ with Flask, SQLite, NumPy, Pandas, Scikit-learn, and ReportLab.
- **Frontend**: React 18, Vite 5, PWA Service Worker via `vite-plugin-pwa`, and custom responsive design tokens.
- **Offline Reliability**: Client-side Indexed/Local storage queue with automatic background synchronization upon reconnection.

---

## Quick Start Guide

### Prerequisites
- Python 3.10 or newer
- Node.js 18 or newer (with npm)
- Git

### 1. Environment Configuration
Copy the template configuration file:
```bash
# Windows PowerShell / macOS / Linux
cp .env.example .env
```

### 2. Backend Setup
```bash
# Windows PowerShell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
```

### 3. Generate & Load Demo Data
```bash
# Generate synthetic hourly and daily datasets (seed 42)
python data/demo.py generate

# Populate database tables
python data/demo.py load --reset
```

### 4. Build Frontend Assets
```bash
cd frontend
npm install
npm run build
cd ..
```

### 5. Run the Application
Start the Flask application server:
```bash
python backend/app.py
```
The server will bind to `0.0.0.0:8000`.
- Open your desktop browser at `http://localhost:8000`.
- To view the component design system catalog, navigate to `http://localhost:8000/design`.

---

## Accessing from Mobile Device (Same Wi-Fi)

1. Ensure your laptop and mobile device are connected to the same local wireless network.
2. Note your laptop's local IP address (e.g. `192.168.1.X` or `10.X.X.X`).
3. Open mobile Safari or Chrome and navigate to:
   ```
   http://<YOUR-LAPTOP-IP>:8000
   ```
4. On iOS Safari, tap **Share** -> **Add to Home Screen**.
5. On Android Chrome, tap the menu -> **Install app** or **Add to Home screen**.

---

## Running Automated Tests

To execute the backend verification test suite:
```bash
cd backend
python -m pytest tests -v
```

To execute the frontend i18n test suite and production build:
```bash
cd frontend
npm test
npm run build
```

---

## Added Features & API Endpoints

### Feature 1: Live Air-Quality Card with Category
- **Backend (`GET /api/live?profile_id=1`)**: Fetches current weather (`temperature`, `humidity`, `rainfall`) and PM2.5 from Open-Meteo and classifies PM2.5 using US EPA 24-hour PM2.5 breakpoints (`good`, `moderate`, `sensitive`, `unhealthy`, `very_unhealthy`, or `null` if PM2.5 is missing). Returns HTTP `503` when live conditions are unreachable so stale cached numbers are never shown as live.
- **Frontend (`AirCard`)**: Displayed on Home below the pinned emergency banner, showing category pills with text labels, non-medical guidance tips, and required attributions (`Weather and air quality: Open-Meteo.com (CC BY 4.0)` and `Air quality data: CAMS via Open-Meteo.com`). Automatically refreshes every 10 minutes and when returning to the foreground.

### Feature 2: Daily Risk Alert (Non-Diagnostic)
- **Backend (`GET /api/risk?profile_id=1`)**: Compares today's live conditions with past attack-day medians only when `run_analysis(profile_id)` has status `"ok"` and only for factors whose verdict is `"possible higher risk"`. Returns `"not_enough_data"`, `"no_alert"`, `"alert"`, or `"unavailable"` (HTTP `200`), always including the safety disclaimer.
- **Frontend (`RiskAlert`)**: Renders an amber non-diagnostic notice below the Live Air-Quality Card on Home with a **Got it** dismissal persisted per calendar day in `localStorage` (`tt_risk_dismissed`).

### Feature 3: Symptom-Free Streak
- **Backend (`GET /api/streak?profile_id=1`)**: Returns `{ current, best, last_checkin, today_answered }`. Missing days, symptomatic check-ins, and attacks break the streak; if today has not been answered yet (and no attack occurred today), `current` counts backwards from yesterday.
- **Frontend (`StreakCard`)**: Shown on Check-in above the 7-day strip and refreshes immediately after saving a check-in. When `current >= 7`, a streak badge also appears on Home.

### Feature 5: CSV Export
- **Backend (`GET /api/export?profile_id=1&kind=attacks|checkins|daily`)**: Exports UTF-8 with BOM (`utf-8-sig`) CSV files (`triggertrace_<kind>_profile_<id>.csv`) generated via Python's `csv` module without personal names or footer comment rows. Returns `400` for invalid `kind` and `404` for unknown profiles.
- **Frontend (`api.downloadCsv`)**: Doctor Summary screen provides **Export attacks (CSV)**, **Export check-ins (CSV)**, and **Export daily table (CSV)** buttons using `VITE_API_URL`.

### Feature 9: Tamil Language Support (`English | தமிழ்`)
- **Frontend (`frontend/src/i18n.js`)**: Full English and Tamil dictionaries (`localStorage` key `tt_lang`, default `en`), synced with `document.documentElement.lang` (`"en"` / `"ta"`), loading `Noto Sans Tamil` (weights `400` and `700`) for Tamil while keeping `Poppins` for English and Western numerals across dates and numbers.
- **Note on PDF & Review Status**:
  - The generated Doctor Summary **PDF stays in English** so clinicians receive consistent reports; CSV exports also remain language-neutral tabular records.
  - All Tamil translations in [frontend/src/i18n.js](frontend/src/i18n.js) are marked as needing review by a native Tamil speaker.

### Separate Frontend / Backend Vercel Configuration
- Set `VITE_API_URL` in the frontend Vercel project environment variables to the backend deployment origin (no trailing slash).
- Set `CORS_ORIGINS` on the backend to include the deployed frontend origin(s).

### Google OAuth 2.0 Sign-In (Firebase Authentication)
TriggerTrace supports optional **Google OAuth 2.0 sign-in via Firebase Authentication**, alongside **Demo / Guest mode** for offline testing:
1. Create a project in [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Google**.
3. Under **Authentication → Settings → Authorized domains**, add `localhost` and your deployed Vercel domain(s).
4. Register a Web App in Firebase Project Settings and copy the config values into `frontend/.env` (see [frontend/.env.example](frontend/.env.example)):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
5. Set `FIREBASE_PROJECT_ID` in root `.env` (and Vercel backend environment variables) so Flask verifies `Authorization: Bearer <idToken>` with Google's Firebase public keys and isolates profiles per `firebase_uid` (`GET /api/auth/me`).

---

## Resetting Demo Data

To wipe and reseed the synthetic baseline at any time:
```bash
python data/demo.py load --reset
```

---

## License

Distributed under the terms of the MIT License. See [LICENSE](LICENSE) for details.
