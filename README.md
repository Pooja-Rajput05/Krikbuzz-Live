# Krikbuzz Live

Mobile-first cricket match centre for the AccioJob challenge.

## Local setup

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
cp server/.env.example server/.env
npm run dev
```

Open the URL printed by Vite. The API listens on port 3000 by default.
Set PORT in server/.env to change it. Keep MONGODB_URI blank for the
foundation alone or supply a private MongoDB connection string. A configured
connection must succeed before the server starts. Never commit server/.env.

For a single server, run `npm run build` followed by `npm start`.

## Feature status

Phase 1 includes the React shell and `GET /api/health` returning `{"status":"ok"}`.
Application checks are deferred. Authentication, matches, WebSockets, predictions,
chat and AI are pending. Test logins will be documented after authentication.

## AI usage log

[Development assistance by phase](AI_USAGE.md) · [Architecture](ARCHITECTURE.md)
