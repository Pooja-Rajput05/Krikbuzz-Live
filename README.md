<div align="center">
  <img src="client/public/icons/icon-192.png" width="76" height="76" alt="Krikbuzz Live icon" />

  <h1>Krikbuzz Live</h1>

  <p><strong>AccioJob India AI Open Hackathon · Round 2 · Full Stack Developer</strong></p>

  <p>
    Every ball, every over, zero missed moments.<br />
    A mobile-first, always-live T20 cricket match centre featuring <strong>sub-second WebSocket fan-out</strong>,
    <strong>ordered reconnect replay</strong>, <strong>over predictions &amp; live leaderboards</strong>,
    <strong>AI-moderated fan chat</strong>, and <strong>scorecard-grounded AI commentary &amp; Q&amp;A</strong>.
  </p>

  <p>
    <a href="https://krikbuzz-live-dlcz.onrender.com"><strong>🌐 Open Live Demo</strong></a> ·
    <a href="https://krikbuzz-live-dlcz.onrender.com/api/health"><strong>💚 Health Check</strong></a> ·
    <a href="ARCHITECTURE.md"><strong>📐 Architecture</strong></a> ·
    <a href="AI_USAGE.md"><strong>🤖 AI Usage Log</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-24+-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24+" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0b1f1a" alt="React 19" />
    <img src="https://img.shields.io/badge/Express-5-0b1f1a?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
    <img src="https://img.shields.io/badge/MongoDB-Replica%20Set-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Replica Set" />
    <img src="https://img.shields.io/badge/WebSocket-WSS%20Live-0f766e?style=flat-square&logo=socketdotio&logoColor=white" alt="WebSocket Live" />
    <img src="https://img.shields.io/badge/AI-Gemini%20%2B%20OpenRouter-4285F4?style=flat-square&logo=googlegemini&logoColor=white" alt="Gemini and OpenRouter AI" />
    <img src="https://img.shields.io/badge/50%20Clients-7ms%20spread-16a34a?style=flat-square" alt="50 clients in 7ms" />
    <img src="https://img.shields.io/badge/Uptime-100%25%20Monitored-0d9488?style=flat-square" alt="Uptime 100%" />
  </p>
</div>

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend & PWA** | React 19, Vite 7, React Router, Tailwind CSS 4, Lucide Icons, Workbox Service Worker, IndexedDB (offline scorecard), Web Speech API (`en-IN` voice input) |
| **Backend & Realtime** | Node.js 24+, Express 5, native `ws` WebSocket hub (`?matchId=demo&since=<seq>`), UptimeRobot 5-min keep-alive |
| **Persistence & Scale** | MongoDB Atlas (replica set transactions, sequenced balls, users, predictions, chat) + optional **Redis Pub/Sub** (`redisBus.js`) for multi-instance fan-out & shared Lua chat rate limiting |
| **AI & Guardrails** | Multi-provider JSON-mode LLM client (`Gemini 3.1 Flash-Lite` → `OpenRouter` `openrouter/free` → optional `Groq`), strict Zod enum validation, deterministic MongoDB stats, grounded fallback on transient `429`/`503` outages |
| **Auth & Security** | `bcryptjs` password hashing, 24h Bearer JWT auth, server-enforced `fan` / `admin` roles, sliding-window chat rate limit (`5/10s`), fail-closed AI moderation |
| **Testing & Hosting** | Node Test Runner (`19/19` passing), Supertest, `mongodb-memory-server`, Playwright, Render Web Service (auto-deploy from `main`) |

---

## Live Links

| Resource | URL |
| --- | --- |
| **Live App** | https://krikbuzz-live-dlcz.onrender.com |
| **Health Check** | https://krikbuzz-live-dlcz.onrender.com/api/health |
| **Live Match Snapshot (`demo`)** | https://krikbuzz-live-dlcz.onrender.com/api/matches |
| **Ball History Replay** | `https://krikbuzz-live-dlcz.onrender.com/api/matches/demo/balls?since=0` |
| **Live Leaderboard** | https://krikbuzz-live-dlcz.onrender.com/api/matches/demo/leaderboard |
| **Live WebSocket Stream** | `wss://krikbuzz-live-dlcz.onrender.com/ws?matchId=demo&since=0` |
| **GitHub Repository** | https://github.com/Pooja-Rajput05/Krikbuzz-Live |

> **Uptime:** Monitored 24/7 via UptimeRobot pinging `/api/health` every 5 minutes (`100% Up`, zero cold-start sleep).

---

## Architecture

```mermaid
flowchart LR
  C["React 19 + Vite PWA<br/>(Mobile-first, Offline Scorecard)"]
  API["Express 5 REST API<br/>(Auth, Matches, Predict, Chat, Ask)"]
  WS["WebSocket Hub (/ws)<br/>(Fan-out + ?since=seq Replay)"]
  SIM["Ball Simulator<br/>(demo · 2.5s loop)"]
  DB[("MongoDB Replica Set<br/>(Transactions, Balls, Users,<br/>Predictions, Chat)")]
  RED[("Redis Pub/Sub<br/>(Optional Multi-Instance Scale)")]
  AI["Multi-Provider AI Client<br/>(Gemini → OpenRouter → Grounded Fallback)"]

  C <-->|HTTPS JSON / Bearer JWT| API
  C <-->|WSS Ball, Chat & Leaderboard| WS
  SIM -->|Atomic commit| DB
  SIM -->|Broadcast| WS
  API <--> DB
  WS <--> DB
  WS <-.->|Optional G1| RED
  API -.->|Rate limit / Tick lock| RED
  API --> AI
  SIM -->|Non-blocking Commentary & Recap| AI
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the detailed data model, sequence replay protocol, and scaling trade-offs.

---

## Evaluation Checklist & Feature Status

| Area | Requirement | Status |
| --- | --- | --- |
| **M1 · Auth & Roles** | Secure signup/login (`bcryptjs` + JWT 24h), server-enforced `fan` & `admin` roles | ✅ Verified (`npm test` + live) |
| **M2 · Live Feed & Data Model** | Sequenced balls, legal-ball overs, strike rotation, free hits, ties, restart loop | ✅ Verified (`npm test` + live) |
| **M3 · Realtime & Replay** | WebSocket fan-out `< 1s` to 50 clients + ordered `since=<seq>` reconnect replay | ✅ Verified (`50/50` clients in **`7ms`** spread) |
| **M4 · Predictions & Leaderboard** | Next-over buckets (`0-5`, `6-10`, `11+`), lock on first ball/extra, no double picks, `10/3/0` scoring | ✅ Verified (`npm test` + live) |
| **M5 · Fan Chat** | Realtime per-match chat, sliding-window rate limit (`5 / 10s → HTTP 429`), AI moderation (`HTTP 422`) | ✅ Verified (`[201×5, 429]`, abuse `422`) |
| **M6 · AI Features** | Non-blocking ball commentary + grounded "Ask the Match" Q&A + strict refusal & schema validation | ✅ Verified (`Gemini → OpenRouter → Grounded Fallback`) |
| **M7 · Product Quality** | Responsive mobile/desktop UI, loading/empty/error states, light/dark themes, keyboard & ARIA basics | ✅ Verified |
| **G1 · Redis Scale-out** | Pub/Sub relay, distributed simulator lock (`SET NX`), shared Lua chat rate limiter | ✅ Implemented (`server/src/websocket/redisBus.js`) |
| **G2 · AI Innings Summary** | One recap per completed innings with exactly 3 highlights | ✅ Verified (`npm test`) |
| **Bonus · PWA Offline Scorecard** | Service worker + IndexedDB cached public scorecard | ✅ Built & verified |
| **Bonus · Wicket Push Alerts** | Encrypted Web Push (`web-push` VAPID) + browser notification bell in navbar | ✅ Verified (`npm test`) |
| **Bonus · Voice "Ask the Match"** | Indian-English (`en-IN`) speech-to-text & answer playback | ✅ Implemented |

### Additional UI Highlights
- **Match Switcher Strip:** Live backend `demo` match (**Mumbai vs Chennai** with custom MI/CSK crests) alongside 3 interactive simulated international T20I previews (**India vs Australia**, **England vs South Africa**, **Pakistan vs New Zealand**) with real SVG country flags and persistent selection across pages.
- **Interactive Analytics:** Embedded 20-over explorer bar chart, SVG Run Progression area graph with wicket markers, match KPI cards, top batters/bowlers leaders, and a Quick Catch-Up modal.
- **Theme & Accessibility:** Luminous light & dark modes, `Newsreader` + `Outfit` + `JetBrains Mono` typography, sticky compact score bar, and reduced-motion support.

---

## Required API & WebSocket Contract

| Endpoint | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Process check → `{"status":"ok"}` |
| `POST /api/auth/signup` | Public | `{name, email, password}` → `{token, user}` (creates `fan`) |
| `POST /api/auth/login` | Public | `{email, password}` → `{token, user}` (24h Bearer JWT) |
| `GET /api/matches` | Public | Returns `{matches:[...]}` with live `demo` game ID, `seq`, and scorecards |
| `GET /api/matches/:id/balls?since=<seq>` | Public | Returns `{balls:[...]}` strictly after `seq` in ascending order |
| `WS /ws?matchId=<id>&since=<seq>` | Public | Replays missed balls in order, then streams live `{type:"ball", seq, ...}`, `chat`, and `leaderboard` events |
| `POST /api/matches/:id/predictions` | Bearer | `{innings, over, bucket}` (`0-5`, `6-10`, `11+`); duplicate/closed returns `409` |
| `GET /api/matches/:id/leaderboard` | Public | Current game standings sorted by points (ties share rank) |
| `POST /api/matches/:id/chat` | Bearer | `{text}` (1–300 chars); rate limit `5/10s` (`429`); abuse blocked (`422`) |
| `POST /api/matches/:id/ask` | Public | `{question}` → `{"answer":"..."}` grounded strictly in stored match data |
| `POST /api/matches/:id/simulate` | Admin only | Adds one delivery; fans receive `HTTP 403` |
| `GET /api/matches/:id/summaries` | Public | Recent AI innings recaps with 3 highlights |
| `GET/POST /api/matches/:id/push` | Public / Bearer | VAPID public key & wicket push subscription toggle |

---

## Test Logins

- **Fan account (self-service):** Register any account directly at **`/signup`** (or `POST /api/auth/signup`). Passwords require 8–72 characters; signup always creates a `fan` role (role injection is ignored server-side).
- **Admin account (private provisioning):** Admin credentials are never hardcoded or committed. Provision one privately with:
  ```sh
  ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=your-strong-password npm run seed:admin -w server
  ```
  Then remove both environment variables immediately.

---

## Verification Summary

| Suite | Result |
| --- | --- |
| `npm test` (automated unit & integration suite) | **19 / 19 passed** (`12.0s`) |
| Live REST contract suite (local & Render) | **12 / 12 passed** |
| **50-client concurrent WebSocket fan-out** | **50 / 50 received** exact ball in **`7ms` spread** (`< 1000ms` req) |
| Live `wss://` reconnect replay on Render | **PASS** (`seqs=[12367,12368,12369]`, ascending) |
| Chat rate limiting (`M5`) | **PASS** (`[201, 201, 201, 201, 201, 429]`) |
| Production client build (`npm run build`) | **PASS** (PWA + Workbox service worker) |
| Git history secret scan | **Clean** (no `.env` files committed) |

---

## Local Setup

### Option 1: Try locally with zero credentials (in-memory MongoDB)
Requires **Node.js 24+**.
```sh
npm ci
npm run build
npm run demo
```
Open `http://127.0.0.1:4188`. Starts an isolated local MongoDB replica set and temporary JWT secret (external AI calls disabled in demo fixture).

### Option 2: Persistent setup (MongoDB Atlas + AI providers)
```sh
npm ci
cp server/.env.example server/.env
# Fill MONGODB_URI, JWT_SECRET (>=32 chars), and AI keys in server/.env
npm run dev          # Development (API :3000 + Vite dev server)
# Or production single-server:
npm run build
npm start
```

### Environment Variables (`server/.env.example`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Optional | API/app port (default `3000`; Render assigns automatically) |
| `MONGODB_URI` | Yes | Transaction-capable MongoDB replica set URI (e.g. Atlas) |
| `JWT_SECRET` | Yes | Random secret string (`≥ 32` characters) |
| `GEMINI_API_KEY` | Recommended | Primary LLM key (JSON-mode chat completions) |
| `GEMINI_MODEL` | Optional | Default: `gemini-3.1-flash-lite` |
| `OPENROUTER_API_KEY` | Optional | Automatic fallback when Gemini hits `429`/`503`/timeout |
| `OPENROUTER_MODEL` | Optional | Default: `openrouter/free` (auto-routes to active free model) |
| `GROQ_API_KEY` | Optional | Optional Groq fallback (`llama-3.1-8b-instant`) |
| `COMMENTARY_BATCH_SIZE` | Optional | `1–12` (default `4`; recommended `12` on free tier) |
| `COMMENTARY_INTERVAL_MS` | Optional | Delay between commentary batches (default `250`, recommended `15000` on free tier) |
| `REDIS_URL` | Optional | Enables multi-instance WebSocket pub/sub & shared rate limiter (`G1`) |
| `REDIS_PREFIX` | Optional | Namespace prefix per environment (default `krikbuzz`) |
| `SIMULATOR_ENABLED` | Optional | `true` on exactly one instance, `false` on secondaries |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Optional | Enables encrypted browser wicket push notifications |

---

## Walkthrough Deep-Dive

1. **How does a reconnecting fan get missed balls?**
   - Clients persist the last processed ball `seq` and reconnect to `/ws?matchId=demo&since=<lastSeq>`.
   - On connect, the hub queries MongoDB for all balls with `seq > since` in ascending order, delivers them **before** flushing live events, and deduplicates by `seq`. Only `ball` events advance the cursor (`chat` and `leaderboard` never advance it).

2. **How do we stop the AI from inventing stats?**
   - The LLM is **never** allowed to generate numbers for "Ask the Match". It only maps a user question to a fixed enum intent (`topScorer`, `mostWickets`, `sixes`, `fours`, `score`, `target`, `runRate`, `requiredRate`, `previousOver`, `unsupported`) validated by a strict **Zod schema**.
   - Every statistic is computed deterministically from the authoritative MongoDB scorecard. Unsupported questions receive a refusal; malformed/hallucinated LLM responses are rejected with HTTP `503`.
   - On transient provider outages (`429`/`503`/timeout), `aiClient.js` rotates **`Gemini → Groq → OpenRouter`** and finally falls back to a strict regex intent matcher (Ask AI) and local abuse filter (Moderation) so the app stays operational unattended.

3. **What breaks first at 100,000 fans?**
   - First bottleneck: **single-instance WebSocket memory, open file descriptors, and event-loop fan-out** (plus cold-connect replay bursts hitting MongoDB).
   - Scale path: run multiple stateless WS nodes behind a load balancer using the built-in **Redis pub/sub hub (`redisBus.js`)**, serve `client/dist` via a CDN, add MongoDB read replicas + connection pooling + indexed/capped replay windows, and run `SIMULATOR_ENABLED=true` on a single dedicated leader instance.

---

## Documentation & Logs

- [ARCHITECTURE.md](ARCHITECTURE.md) — System design, data model, replay & scaling trade-offs
- [AI_USAGE.md](AI_USAGE.md) — Development assistance log by phase
- [TEST_REPORT.md](TEST_REPORT.md) — Verification results and checks
- [DESIGN.md](DESIGN.md) — Visual and UX guidelines
- [PROGRESS.md](PROGRESS.md) — Phase-by-phase build log
