# Architecture

## Backend

- `POST /api/geocode` resolves an address to latitude and longitude using Nominatim.
- `POST /api/solar` validates solar system assumptions and proxies PVWatts v8.
- `POST /api/calculate` geocodes when needed, fetches solar production, and calculates ROI.
- `POST /api/advise` streams a Gemini recommendation over Server-Sent Events.

## Frontend

- `App.jsx` manages currency preferences, request state, and report printing.
- `InputForm.jsx` captures Iraqi household assumptions with Baghdad defaults.
- `ResultDashboard.jsx` composes KPI cards, charts, and the AI adviser.
- `useSolarCalculation.js` wraps the calculate request lifecycle and supports retries.
- `useAIAdvice.js` streams incremental advice text and handles reconnectable errors.
