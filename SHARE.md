# TriggerTrace — Shareable Links & Demo Notes

- **Main link (share this):** https://triggertrace.vercel.app
- **Backend health check:** https://triggertrace-api.onrender.com/api/health

## How to Install on a Phone
- **Android Chrome:** Open the main link → tap the browser menu (`⋮`) → **Install app** (or **Add to Home screen**).
- **iPhone Safari:** Open the main link → tap **Share** (`↑`) → **Add to Home Screen**.

## Demo Notes
- **Sign-in required (per-user profiles):** Visitors sign in with **Google** (`Firebase Authentication`) on first visit so each person gets their own private, isolated profile(s) rather than sharing data.
- **Patterns threshold:** The **Patterns** screen shows *"not enough data"* until at least **10 attack days** and **30 check-in days** exist for the active profile. An optional **View demo pattern analysis** preview (and **Download demo PDF (sample)** on Doctor Summary) lets visitors explore the analysis without altering their personal logs.
- **Free-tier cold start:** The free Render backend service sleeps when idle. Open the backend health check link (`https://triggertrace-api.onrender.com/api/health`) about a minute before presenting so it wakes up and returns `{"status":"ok"}`.
- **Ephemeral free-tier storage:** Data stored on the free hosting tier (`/tmp` SQLite database) can reset when the Render backend redeploys or restarts.
- **Language note:** The app UI supports English and Tamil (`English | தமிழ்` in Settings); generated doctor PDF reports remain in English.

## Attribution
- Weather and air quality: Open-Meteo.com (CC BY 4.0)
- Air quality data: CAMS via Open-Meteo.com
