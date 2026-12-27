# AI usage log

## Phase 1

OpenAI Codex reviewed the challenge, proposed the stack and wrote the npm
workspace configuration, Express API, MongoDB connection, React interface,
Vite proxy and documentation. Codex handled dependency installation and Git
commits. Application testing and deployment were deferred at the user's request.

## Phase 2

Codex installed bcryptjs, jsonwebtoken and Zod, implemented the user model,
auth routes, role guards, error handling and admin script, and updated setup
documentation. No application tests or account provisioning were performed.

## Phase 3

Codex wrote the T20 scoring engine, fictional team rosters, transaction-backed
simulator, match API and documentation. Runtime verification remains deferred.

## Phase 4

Codex installed ws and implemented server-side match rooms, replay, post-commit
broadcasting, heartbeat cleanup and slow-client handling. Runtime checks deferred.

## Phase 5

Codex implemented prediction validation, transactional locking and settlement,
rank aggregation, live leaderboard updates and documentation. Testing deferred.

## Phase 6

Codex implemented chat storage, history, validation, rate limiting and WebSocket
broadcasts. No AI moderation or runtime verification was performed in this phase.

## Phase 7

Codex implemented a Groq client, moderation, a persistent commentary worker
and intent-based Q&A. Runtime AI uses Groq for text generation and classification.
No provider inference, application tests or deployment performed during development.

## Phase 8

Codex implemented React navigation, auth forms, session state, match views,
socket recovery, fan interactions, admin controls and responsive styling.
No build, browser inspection or application testing was performed.

## Phase 9

Codex captured the Phase 8 match UI with local MongoDB and implemented browser
speech, PWA caching, IndexedDB and recap delivery. Groq selects verified facts
for summaries. Phase 9 functionality has not been tested.

## Phase 10

Codex authored and ran local Node, Supertest, Chromium and WebSocket checks,
fixed the Ask AI failure state and recorded observed results in TEST_REPORT.md.
AI provider and microphone inputs were simulated in tests.

## Editorial redesign · 24 December

The user selected the cream and forest-green editorial concept. Codex implemented
the homepage, typography, responsive views and motion. OpenAI image generation
produced the cricket cover art. It illustrates the sport and does not depict a
live event. Score and delivery data continue to come from the simulator.

## Local completion · 24 December

Codex fixed chat retry timing, updated the retired Groq default to the provider's
recommended replacement, revised local shutdown and documentation and ran local
checks. No production credentials or real AI calls were used.

Codex migrated the server from Groq to Gemini, checked synthetic match data
with live Gemini, added a bounded retry and tested local persistence. Atlas
connection remains unverified. No credential values included in documentation.

25 December · Codex reviewed the challenge contract, reproduced and fixed a
commentary timing bug, expanded replay, ranking and accessibility tests, ran
a live Gemini spot check with synthetic data and prepared a local launcher.

25 December · Codex implemented Redis fan-out, rate limiting and wicket
notifications, ran local two-server load and simulated push tests, and
documented configuration and operational limits.

## 26 December 2026 · Google Antigravity (`Gemini Helium (Medium)`)

- Installed dependencies, built the production Vite PWA client, generated a secure local `JWT_SECRET` in `server/.env` (untracked), configured MongoDB Atlas & Gemini connectivity, and started/stopped the local server on port `3001` (avoiding port `3000` conflict).
- Verified `/api/health` and live `/api/matches` progression.

## 27 December 2026 · Google Antigravity (`Gemini Helium (Medium)`)

- **UI & UX Engineering:** Built `MatchPulse.jsx` (On-The-Field cards, interactive 20-over explorer, SVG Run Progression area graph with wicket markers, Quick Catch-Up modal), upgraded `Score.jsx` (compact sticky score bar, team crests), added dedicated `Predict`, `Ask AI`, `Stand` (fan chat), and podium `Ranks` views (`ActionPage.jsx`, `ActiveMatchContext.jsx`), added 3 international T20I preview matches with SVG country flags (`IND vs AUS`, `ENG vs SA`, `PAK vs NZ`), restored the lime cricket-ball brand mark with luminous light/dark themes, enhanced the Insights KPI dashboard and Sign In card, and cleaned up navbar shadows & footer.
- **Backend Reliability & Multi-Provider AI:** Added `/predict`, `/ask`, and `/chat` SPA fallback routes in `server/src/app.js`. Built multi-provider JSON-mode fallback in `aiClient.js` (`Gemini → Groq → OpenRouter (openrouter/free) → local grounded fallback`) and hardened `askService.js` / `moderationService.js` to fall back only on transient outages (`429`/`5xx`/timeout) while keeping strict `503` on missing keys or malformed responses.
- **Testing & Deployment:** Verified all `19/19` automated backend integration tests (`npm test`), `12/12` live REST contract checks, `50/50` concurrent WebSocket fan-out (`7ms` spread), chat rate limiting (`[201×5, 429]`), live Render deployment (`https://krikbuzz-live-dlcz.onrender.com`), live `wss://` reconnect replay, and 24/7 UptimeRobot monitoring (`100% Up`).
- **Documentation:** Updated `README.md`, `AI_USAGE.md`, and `server/.env.example`, and pushed clean scoped commits to GitHub `main`.
