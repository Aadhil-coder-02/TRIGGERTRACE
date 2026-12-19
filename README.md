# TriggerTrace

**Link every asthma attack to the air around it.**

TriggerTrace is an installable web app (PWA) that helps people with asthma find out which environmental conditions are linked to their attacks. Log an attack with one tap, answer a daily check-in, and the app attaches local air quality and weather data to each day. Over time it shows **possible patterns** with confidence notes, and creates a one-page PDF summary for your doctor.

> **Theme:** SDG 3, Good Health and Well-being
> **Team:** Heal 4 All
> **Status:** Prototype (version 1.0)

**Live app:** https://triggertrace.vercel.app
**Backend health check:** `https://<your-backend-url>/api/health`

---

## Safety first

- TriggerTrace does **not** diagnose asthma or any other condition.
- It gives **no treatment advice**. It never tells you to start, stop or change any medicine.
- Results are **possible patterns, never causes**.
- **During a severe attack, follow your asthma action plan or call emergency services first.** Log the attack afterwards.

---

## Features

- **One-tap "Attack now"** saves the time and district immediately.
- **Follow-up questions** for severity and inhaler use, answered when you feel calm. Skipping keeps the attack.
- **Past attack entry** for attacks that already happened, marked as "logged later".
- **Daily check-in.** A day you do not answer is never counted as symptom-free.
- **Live conditions** for your district: temperature, humidity, rain and PM2.5.
- **Possible patterns** from logistic regression, shown with odds ratios, uncertainty ranges and a simple check. Shown only after enough data exists.
- **Doctor summary PDF** with the attack list, possible patterns and the safety disclaimer.
- **Offline logging.** Attacks and check-ins are saved on the phone when there is no connection, and upload when you are back online.
- **Profiles** for yourself or a child or older adult (caregiver mode).
- **Delete your data** at any time.

---

## How it works

1. You tap **Attack now**. The app stores the time and your district.
2. The backend fetches weather and air-quality data for that time and place from Open-Meteo and stores it.
3. Each day is recorded as attack or no attack, with symptom-free days counted only when you answered the check-in.
4. Logistic regression estimates how much each factor is linked to attack days. Bootstrap resampling gives the uncertainty range.
5. The app shows a possible pattern only when there are at least **10 attack days and 30 check-in days**. Otherwise it says "not enough data".

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, installable PWA (vite-plugin-pwa), Poppins font |
| Backend | Python, Flask, flask-cors, gunicorn |
| Database | SQLite |
| Analysis | pandas, numpy, scikit-learn |
| Reports | ReportLab |
| Environment data | Open-Meteo weather, air-quality and archive APIs |
| Deployment | Vercel (frontend), Render (backend) |

---

## Project structure

```
TRIGGERTRACE/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
├── backend/
│   ├── app.py             app setup, configuration, database, serves the frontend
│   ├── schema.sql         database tables
│   ├── api.py             all /api routes
│   ├── analysis.py        daily table, logistic regression, verdicts
│   ├── environment.py     weather and air data: fetch and cache
│   ├── report.py          doctor PDF
│   ├── requirements.txt
│   └── tests/test_core.py
├── data/
│   ├── demo.py            demo data (synthetic, for testing only)
│   ├── synthetic_sample.csv
│   └── cache/
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public/            manifest and icons
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api.js         backend calls and offline queue
        ├── screens.jsx    all screens
        ├── components.jsx shared UI
        └── styles.css
```

---

## Run it on your computer

You need **Python 3.10+**, **Node.js 18+** and **Git**.

### 1. Clone the repository

```bash
git clone https://github.com/Aadhil-coder-02/TRIGGERTRACE.git
cd TRIGGERTRACE
```

### 2. Create the settings file

```bash
cp .env.example .env          # Windows PowerShell: copy .env.example .env
```

Open `.env` and set `SECRET_KEY` to a long random value. The other defaults work for Coimbatore.

### 3. Start the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows PowerShell: venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Leave this running. Check http://localhost:8000/api/health. It should show `{"status":"ok"}`.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Run the tests

```bash
cd backend
python -m pytest tests -v
```

### Load demo data (optional, for testing only)

```bash
cd data
python demo.py generate
python demo.py load --reset
```

Demo data is synthetic. Do not use it for real records.

---

## Use it on your phone

Open the live app link in Chrome (Android) or Safari (iPhone).

- **Android:** menu → **Install app**
- **iPhone:** Share → **Add to Home Screen**

To test a local build on your phone, both devices must be on the same Wi-Fi, and you need your computer's IP address in place of `localhost`.

---

## Deploy your own copy

1. **Backend (Render):** create a web service from this repo.
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn app:app --bind 0.0.0.0:$PORT`
   - Set the variables from `.env.example`, and set `CORS_ORIGINS` to your frontend URL.
2. **Frontend (Vercel):** import this repo.
   - Root directory: `frontend`
   - Build command: `npm run build`, output directory: `dist`
   - Set `VITE_API_URL` to your backend URL (no trailing slash), then redeploy.

Never commit your `.env` file or any database file. Both are listed in `.gitignore`.

---

## Privacy

- Only your **district** is stored, never your exact address.
- The app has no accounts, no analytics and no third-party trackers.
- You can delete a profile's attacks and check-ins, or the whole profile, from Settings.
- Demo data is synthetic.

---

## Limitations

- A small number of attacks cannot prove a trigger. Results are possible patterns only.
- Air-quality data is regional, not street-level, and may be coarse for some areas.
- Pollen is not included, because reliable data for India is limited.
- The prototype has no user login. Do not use it for real patient records without adding accounts, HTTPS, encryption and a privacy review.
- Free hosting can sleep when idle and may reset stored data on a restart or redeploy.

---

## Future scope

- Home-screen widget and lock-screen shortcut
- Smart inhaler and smartwatch integration
- Tamil and other regional language support
- Telegram or WhatsApp channel
- Clinic pilot
- Extension to migraines, allergies and eczema

---

## Data attribution

Weather and air quality data: [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0). Air-quality data also requires attribution to CAMS.

---

## Licence

MIT. See [LICENSE](LICENSE).

---

*Built with the vision of making healthcare awareness smarter, simpler and more accessible.*
