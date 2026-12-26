# Krikbuzz Live

Mobile-first cricket match centre for the AccioJob challenge.

## Try the app locally without credentials

Use Node 24 and run these commands at the repository root.

```sh
npm ci
npm run build
npm run demo
```

Open http://127.0.0.1:4188/match. This command starts a private local MongoDB
replica set and creates a temporary signing key. The first start may download
MongoDB 8.0.12. To use a local binary, set MONGOMS_SYSTEM_BINARY to its path.
Register a fan at /signup. The local demo discards its users and scores on exit.
It deliberately disables external AI calls, so chat submissions and Q&A return
503. This is also the browser test fixture. Stop it before running Playwright.

## Persistent setup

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

| Area | Status |
| --- | --- |
| Accounts, server-side roles, T20 engine, reconnect replay, predictions and leaderboard | Implemented with local integration coverage |
| Chat, moderation, commentary, grounded Q&A and innings recaps | Implemented. See TEST_REPORT.md for live checks |
| Mobile and desktop layouts, offline scorecard | Verified in local Chromium |
| Voice questions and answer playback | Editable transcription tested with a synthetic input. Hardware checks pending |
| Public URL, evaluator accounts and uptime | Pending deployment |

`GET /api/health` returns `{"status":"ok"}`. Verify the sequence in
`GET /api/matches` advances before treating a deployment as live.

## AI usage log

[Development assistance by phase](AI_USAGE.md) · [Architecture](ARCHITECTURE.md)

## Authentication

Set MONGODB_URI and a private random JWT_SECRET of at least 32 characters in
server/.env. Authentication returns HTTP 503 without both a connected database
and signing configuration. The health endpoint remains a process check.

- POST /api/auth/signup accepts JSON with name, email and password. Passwords
  require at least 8 characters and at most 72 UTF-8 bytes. Signup creates fans.
- POST /api/auth/login accepts email and password. Both routes return a token
  and user profile. Send the token as `Authorization: Bearer <token>` for
  protected requests. Tokens expire after 24 hours.

To provision a new admin, set ADMIN_EMAIL and ADMIN_PASSWORD privately, run
`npm run seed:admin -w server`, then remove those two variables. Existing
accounts cannot be promoted through this script.

Local results are in [TEST_REPORT.md](TEST_REPORT.md). Evaluator accounts are pending.

## Demo match

Use a transaction-capable MongoDB replica set (such as Atlas) and one server
process. With MONGODB_URI configured, the server automatically resumes demo
and schedules a delivery every 2.5 seconds. Without MongoDB, match routes return 503.

- GET /api/matches returns a matches array with current game IDs and scorecards.
- GET /api/matches/demo/balls?since=0 returns a balls array in ascending sequence
  order. Pass the last seen sequence to avoid downloading the entire history.
- POST /api/matches/demo/simulate with an admin Bearer token adds one random ball.

Overs are numbered 1–20. The final delivery retains the completed scorecard
until the next ball starts innings two or a new game. Ties stand. The demo
models wides and no-balls as one extra each with no additional bat runs.

## Live delivery stream

Connect directly to the API server at `ws://localhost:3000/ws?matchId=demo&since=0`
in development. Use wss over HTTPS. Each JSON ball has type "ball" and an
increasing integer seq. For a fresh scoreboard, fetch /api/matches first and
use its seq to skip old games. Zero or omitted since requests all history.

On disconnect, reconnect with the last sequence processed by the client.
Close code 1008 indicates an invalid match or cursor. Refresh the snapshot
before retrying. Use backoff on temporary failures (1011 or 1013).

## Predictions and rankings

POST /api/matches/demo/predictions with a Bearer token and JSON such as
`{"innings":1,"over":3,"bucket":"6-10"}` during over 2. Choose 0-5, 6-10 or 11+.
Only the next unstarted over is open. A first wide or no-ball locks it.
Duplicate or closed submissions return 409. The final partial over counts,
including extras. Unplayed overs are void.

GET /api/matches/demo/leaderboard returns the current game's leaderboard.
Refresh it on reconnect. Live leaderboard messages include gameId and throughSeq.
Only ball messages advance your replay cursor. Exact predictions earn 10 points,
adjacent buckets earn 3, and others earn 0. Equal points share a rank.

## Fan chat

POST /api/matches/demo/chat with a Bearer token and JSON `{"text":"Great catch!"}`.
Trimmed messages must contain 1–300 characters. A successful post returns 201
with a message object. Each account can submit five messages per rolling ten
seconds across matches. HTTP 429 includes Retry-After in seconds.

GET /api/matches/demo/chat returns the latest 50 messages oldest first in
`messages`. Merge WebSocket events of type `chat` using message._id to avoid
duplicates. Reload history on reconnect. Moderation requires Gemini.

## Gemini configuration

Set GEMINI_API_KEY privately in server/.env. GEMINI_MODEL defaults to
gemini-3.1-flash-lite and must support JSON object output. Verify availability
and account limits at https://ai.google.dev/gemini-api/docs/rate-limits before deployment.
Chat text, questions and delivery details are sent to Gemini for processing.
Blocked chat returns 422. Missing credentials or invalid provider responses
disable posting and Q&A with HTTP 503. The ball simulator remains independent.

POST /api/matches/demo/ask with JSON `{"question":"Who is the top scorer?"}`
returns an answer string under the answer key. Supported topics include match
leaders, total fours or sixes, score, target, rates and the last completed over
of the current innings. Unsupported questions receive a refusal.

Check project quotas in AI Studio before continuous operation. In a managed
network with an HTTPS proxy, use NODE_USE_ENV_PROXY=1 on Node 24.5+.

On Home, use Full commentary to open the Commentary tab. The feed updates immediately while AI lines arrive separately. COMMENTARY_INTERVAL_MS controls the pause after a successful batch (minimum and default 250 ms).

COMMENTARY_BATCH_SIZE accepts 1–12 and defaults to 4. At 2.5 seconds per
delivery expect about 8,640 commentary requests daily for full batches of four,
plus chat, Q&A, retries and backlog. Allow for token limits too. A partial batch
becomes eligible after ten seconds. Merge commentary events by matchId and seq
without advancing the ball cursor. History includes saved commentary.

## Browser application

The home page shows the demo match. Open /match for live scores, batting and
bowling tables, predictions, fan chat and Ask AI. Visit /leaderboard for the
current game's standings. Use /signup or /login to post messages or predict.
Admin accounts also see the simulation button. Vite proxies /api and /ws.
Express serves the built client and supports direct page links.

The browser tab retains credentials and recent picks in session storage.
Individual over estimates use recent deliveries and picks made in this tab.
The server leaderboard provides official totals. Hosted verification is pending.

## Phase 9 enhancements

- Open Ask AI in a compatible browser and allow microphone access to dictate in
  Indian English. Review the transcript before sending. Speech recognition may
  use browser-provider services. Speech synthesis can read the latest answer.
- The production build generates a manifest and service worker. Use HTTPS or
  localhost. Visit a live match online first. Use the install button where
  offered or the browser install menu. When offline, the match routes show the
  last public scorecard saved in IndexedDB, including the device save time.
  Browser storage eviction can remove this copy. The development server does
  not enable offline app caching.
- With Gemini configured, GET /api/matches/demo/summaries returns up to four
  recent recaps. Live summary events contain a summary object. Each recap
  includes three ranked highlights selected from server-computed facts.

Offline reload passed in Chromium. Live speech and sustained provider capacity remain unverified.

## Optional two-instance setup

Use the same MongoDB replica set, JWT secret, Redis URL and REDIS_PREFIX on
both servers. Use a distinct prefix per environment. Use private Redis with
TLS in production. Set SIMULATOR_ENABLED=true on exactly one server and false
on the other. Give each a different PORT when sharing a host. Route HTTP and
WebSocket upgrades to both. The simulator role has no automatic failover.
Omit REDIS_URL for a standalone server.

With a local test Redis running, use
`TEST_REDIS_URL=redis://127.0.0.1:6379 npm run test:load` in a POSIX shell.
Leave TEST_ORIGIN unset. This creates an isolated MongoDB replica set and
splits 50 clients between ports 4189 and 4201, switching servers on reconnect.

## Wicket alerts

Generate a single pair privately with `npx web-push generate-vapid-keys`.
Keep VAPID_PRIVATE_KEY in server secrets. Configure VAPID_PUBLIC_KEY and
VAPID_SUBJECT (a real mailto contact or HTTPS address) on both instances.
Use the same pair on restart. Never commit keys or log subscription endpoints.

Run the built site on HTTPS or localhost, sign in and select Wicket alerts
on the match page. The toggle appears when push is supported and configured.
Grant permission only if desired. Toggle again to unsubscribe on this device.
Alerts can continue after sign-out. On iOS use an installed Home Screen app.
GET /api/matches/demo/push returns the public key. Authenticated POST to the
same path accepts a PushSubscription JSON object or {enabled:false, endpoint}.
For a device check, enable alerts, close the tab, wait for a wicket and tap
the alert to reopen /match. Delivery depends on OS and browser support.
