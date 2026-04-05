# Architecture

## Backend

- `POST /api/geocode` resolves an address to latitude and longitude using Nominatim.
- `POST /api/solar` validates solar system assumptions and proxies PVWatts v8.
- `POST /api/calculate` geocodes when needed, fetches solar production, and calculates ROI.
- `POST /api/ai/brief-verdict` returns a short AI verdict for the first adviser panel.
- `POST /api/ai/analysis` returns the detailed consultation response and suggested follow-up questions.

## Frontend

- `App.jsx` manages currency preferences, request state, and report printing.
- `InputForm.jsx` captures Iraqi household assumptions with Baghdad defaults.
- `ResultDashboard.jsx` composes KPI cards, charts, the alignment score, and the dual AI adviser panels.
- `useSolarCalculation.js` wraps the calculate request lifecycle and supports retries.
- `useAIAdvice.js` manages the brief verdict state, detailed conversation state, and follow-up chat requests.
