# Afya Care

A health companion app: symptom checker, skin photo capture, medicine reminders, women's cycle tracker (calendar, mood, discharge check) and emergency contacts for Uganda.

> **Disclaimer:** Afya Care gives general information only. It does not diagnose or treat. Always see a qualified clinician. In an emergency call 999 or 112.

## Run
```bash
npm install
npm run dev
npm run build
```

## Roadmap
1. React app (this repo)
2. Django backend: accounts, saved reminders and cycle data
3. Skin photo analysis through a vision model
4. Android build with Capacitor, privacy policy, Play Store health declaration

## Before release
- Have a clinician review `src/data/conditions.js` and the cycle/discharge advice.
- Verify every phone number in `src/data/hospitals.js`.
