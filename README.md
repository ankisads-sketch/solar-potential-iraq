# Solar Potential IRAQ

Solar Potential IRAQ is a full-stack web application that helps Iraqi homeowners estimate whether a rooftop solar system is financially worthwhile right now. It combines geocoding, NREL PVWatts production estimates, 25-year ROI modeling, generator displacement savings, and a streaming AI recommendation tailored to Iraq's outage-heavy power reality.

## Stack

- Frontend: React 18, Vite, Tailwind CSS v3, Recharts
- Backend: Node.js 20+, Express 4, Axios, Google Gen AI SDK
- APIs: OpenStreetMap Nominatim, NREL PVWatts v8, Google AI Studio Gemini
- Testing: Vitest, React Testing Library, Playwright

## Project Structure

- `/backend` Express API and financial logic
- `/frontend` Vite React app and charts
- `/docs` product notes and architecture artifacts

## Environment Variables

### Backend

Create [`/backend/.env`](C:/Users/user/Desktop/codex%20projects/solar%20system/backend/.env) from [`/backend/.env.example`](C:/Users/user/Desktop/codex%20projects/solar%20system/backend/.env.example):

- `PORT` API port, defaults to `3001`
- `NREL_API_KEY` required for PVWatts requests
- `GOOGLE_AI_API_KEY` required for AI adviser streaming
- `GOOGLE_AI_MODEL` optional, defaults to `gemini-2.5-flash`
- `FRONTEND_ORIGIN` optional CORS origin, defaults to `http://localhost:5173`

### Frontend

Create [`/frontend/.env`](C:/Users/user/Desktop/codex%20projects/solar%20system/frontend/.env) from [`/frontend/.env.example`](C:/Users/user/Desktop/codex%20projects/solar%20system/frontend/.env.example):

- `VITE_API_BASE_URL` backend base URL, for example `http://localhost:3001`

## Local Development

1. Install dependencies in the root: `npm install`
2. Add backend and frontend env files
3. Start the backend: `npm run dev:backend`
4. Start the frontend in another terminal: `npm run dev:frontend`

## Scripts

- `npm run dev:backend` start the Express API with nodemon
- `npm run dev:frontend` start the Vite frontend
- `npm run build` build frontend and validate backend entrypoint
- `npm test` run backend and frontend Vitest suites
- `npm run test:e2e` run the Playwright smoke test

## Deployment

### Backend

Deploy the [`/backend`](C:/Users/user/Desktop/codex%20projects/solar%20system/backend) workspace to Railway or Render. Set the backend env vars there and expose the service publicly.

### Frontend

Deploy the [`/frontend`](C:/Users/user/Desktop/codex%20projects/solar%20system/frontend) workspace to Vercel and set `VITE_API_BASE_URL` to your deployed backend URL.

## Notes

- The backend proxies all third-party APIs so secrets never reach the browser.
- Iraq defaults emphasize generator displacement because that is the main payback driver in Baghdad and similar markets.
- If an upstream API fails, the UI surfaces a real error and does not silently substitute fake production data.
