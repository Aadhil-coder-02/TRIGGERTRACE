# CHANGES

Summary of all files added and modified for the five TriggerTrace feature additions.

## Backend

- **`backend/environment.py`**:
  - Added `EPA_PM25_BREAKPOINTS` constant (citing US EPA 2024 24-hour PM2.5 NAAQS, 40 CFR Part 58, Table 2 to Subpart G) and `classify_pm25()` returning `good`, `moderate`, `sensitive`, `unhealthy`, `very_unhealthy`, or `None`.
  - Added `resolve_coordinates()` and `get_live_conditions()` to fetch live weather and PM2.5 from Open-Meteo (returning `None` when `USE_CACHE_ONLY=1` or unreachable, with Open-Meteo and CAMS attributions).
- **`backend/analysis.py`**:
  - Added `risk_today()` to compare live conditions against past attack-day medians strictly for `"possible higher risk"` factors when `run_analysis()` returns `"ok"`, using `pm2_5` as a documented proxy when `pm25_lag1` is absent, and including `DISCLAIMER` on every response.
  - Added `streak()` to compute `current`, `best`, `last_checkin`, and `today_answered` where missing days, symptomatic check-ins, and attacks break streaks, and unanswered today counts backwards from yesterday.
- **`backend/api.py`**:
  - Added `GET /api/live` returning live weather, `pm2_5`, `pm2_5_category`, and attributions (HTTP `503` if unavailable).
  - Added `GET /api/risk` returning `risk_today()` status (`not_enough_data`, `no_alert`, `alert`, or `unavailable` with HTTP `200`).
  - Added `GET /api/streak` returning `streak()` metrics (`404` on unknown profile).
  - Added `GET /api/export?profile_id=...&kind=attacks|checkins|daily` returning UTF-8 BOM (`utf-8-sig`) CSV streams using Python's `csv` module, with `400`/`404` validation and no personal name fields or footer comment rows.
- **`backend/tests/test_core.py`**:
  - Added 15 pytest unit and Flask endpoint tests covering PM2.5 category boundaries, `/api/live`, `risk_today`, `/api/risk`, `streak`, `/api/streak`, and `/api/export`.

## Frontend

- **`frontend/src/i18n.js`** *(new)*:
  - Added English (`en`) and Tamil (`ta`) dictionaries (with Tamil marked for native speaker review), `t()`, `useT()`, `getLang()`/`setLang()` persisted in `tt_lang`, `VERDICT_KEY_MAP`/`translateVerdict()`, and locale-aware date/number formatters using Western digits (`-u-nu-latn`).
- **`frontend/src/i18n.test.js`** *(new)*:
  - Added Vitest suite verifying key parity between `en` and `ta`, non-empty Tamil strings, English fallback for unknown languages, and coverage of all four API verdict strings.
- **`frontend/src/api.js`**:
  - Added `VITE_API_URL` support (`buildApiUrl`) across `request()`, `downloadReport()`, and `downloadCsv()`.
  - Added `api.getLive()`, `api.getRisk()`, `api.getStreak()`, and `api.downloadCsv(profileId, kind)` (using `cache: 'no-store'` on live/risk requests).
- **`frontend/vite.config.js`**:
  - Configured Workbox runtime caching so `/api/live` and `/api/risk` use `NetworkOnly` and stale live air-quality values are never served offline from service worker cache.
- **`frontend/index.html`**:
  - Loaded `Noto Sans Tamil` (weights `400`, `700`) alongside `Poppins` from Google Fonts.
- **`frontend/package.json`**:
  - Added `vitest` devDependency and `"test": "vitest run"` script.
- **`frontend/src/styles.css`**:
  - Added `html[lang="ta"]` Tamil font-family rules and responsive `.nav-tab` sizing.
  - Added styles for `.air-card` (including bolder crimson border for `very-unhealthy`), `.risk-alert-card`, `.risk-muted-card`, `.streak-card`, `.streak-badge-row`, and `.lang-toggle`.
- **`frontend/src/components.jsx`**:
  - Added `AirCard`, `RiskAlert`, and `StreakCard` components.
  - Connected `ConfirmDialog`, `EmergencyBanner`, `SyncBanner`, `TopBar`, and `BottomNav` to `useT()`.
- **`frontend/src/App.jsx`**:
  - Loaded streak data alongside attacks and check-ins, passed `streak` and `isOnline` to Home and Check-in screens, and localized the `/design` back button.
- **`frontend/src/screens.jsx`**:
  - Integrated `AirCard`, `RiskAlert` (with daily `tt_risk_dismissed` persistence and 10-minute + foreground refresh), and `>= 7` streak badge on `Screen02Home`.
  - Integrated `StreakCard` above the 7-day strip and post-save streak refresh on `Screen05CheckIn`.
  - Added the three CSV export buttons (`Export attacks`, `Export check-ins`, `Export daily table`) and attributions to `Screen09DoctorSummary`.
  - Added the `"English | தமிழ்"` language toggle to `Screen10Settings`.
  - Translated all user-facing strings across all 12 screens (`Screen01Safety` through `Screen12DesignSystem`), using `translateVerdict()` for API verdicts.

## Documentation

- **`README.md`**:
  - Documented the new features, API endpoints, Vitest test command, English-only PDF behavior, Tamil review notice, Vercel cross-origin variables (`VITE_API_URL`, `CORS_ORIGINS`), and Firebase Google OAuth 2.0 setup.
- **`CHANGES.md`** *(new)*:
  - Listed every modified and added file with rationale.

## Google OAuth 2.0 (Firebase Auth) & Check-in Severity Enhancements

- **`backend/auth.py`** *(new)*, **`backend/app.py`**, **`backend/schema.sql`**, **`backend/api.py`**:
  - Added Firebase ID token verification via `google-auth` (`FIREBASE_PROJECT_ID`), `GET /api/auth/me`, nullable `profiles.firebase_uid` migration, CORS `Authorization` header support, and per-user profile isolation (preserving Guest/Demo mode when no token is sent).
- **`frontend/src/firebase.js`** *(new)* & **`frontend/.env.example`** *(new)*:
  - Configured Firebase Web SDK (`GoogleAuthProvider`, popup with redirect fallback for mobile PWAs, `signOutUser`, `getIdToken`).
- **`frontend/src/api.js`**, **`frontend/src/screens.jsx`**, **`frontend/src/App.jsx`**, **`frontend/src/i18n.js`**:
  - Added `Screen00Auth` (Google Sign-In + Demo/Guest mode), Account card in Settings, automatic `Authorization: Bearer` headers, `attack_today` streak reason display, and inline severity editing on Check-in, Home, and Doctor Summary.
