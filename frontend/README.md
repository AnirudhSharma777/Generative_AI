# Orbit AI frontend

React + TypeScript + Tailwind UI for the existing FastAPI chatbot.

## Run locally

1. Copy `.env.example` to `.env` if the API is not running at `http://127.0.0.1:8000`.
2. Install dependencies with `npm install`.
3. Start the app with `npm run dev`.

The FastAPI server should be running separately. The frontend uses the existing conversation endpoints and does not contain Gemini or MongoDB credentials.
