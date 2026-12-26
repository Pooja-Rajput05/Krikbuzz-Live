# Krikbuzz Live verification · 23 December 2026

## Reproduction

Use Node 24, npm ci and Chromium. Install Chromium with npx playwright install chromium
if /usr/bin/chromium is unavailable. The tests create isolated MongoDB replica
sets with mongodb-memory-server. Set MONGOMS_SYSTEM_BINARY to a local mongod
8.0.12 executable to skip its download. Never supply production credentials.

- npm test runs the backend suite.
- npm run build generates the client and service worker.
- npm run test:browser uses a dedicated server on port 4188.
- npm run test:load starts a local server on 4189, restarts it and measures 50 clients.
  TEST_ORIGIN can target an authorized deployed instance instead. Only compare
  timestamps between hosts after verifying clock synchronization.

## WebSocket delivery

| Local run | Clients | Balls per client | Received | Median | p95 | Max | Longest delivery interval |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Initial | 50 | 12 | 600/600 | 22 ms | 138 ms | 139 ms | 2591 ms |
| After process restart | 50 | 12 | 600/600 | 14 ms | 33 ms | 38 ms | 2509 ms |

Each client received the same ordered sequence as stored history with no gaps
or duplicates. Timing starts at the server's pre-commit ball timestamp and ends
at the local client's message handler. The second run resumed from seq 2 at 3.
These short local runs cannot establish performance over a public network.

## Security and limitations

Production npm audit reported zero known vulnerabilities. The development
dependency tree reported four moderate findings through vite-plugin-pwa,
workbox-build, glob and minimatch. npm recommended a breaking downgrade,
which was not applied. A targeted Git patch scan for obvious Groq/GitHub
tokens, embedded MongoDB credentials, private keys and populated secret
assignments found no matches. This limited scan cannot guarantee absence of secrets.

No live Groq inference, real microphone or speaker, device installation, hosted
MongoDB, public URL or uptime verification. Provider responses in tests are
fixtures. Validate real moderation, quota, commentary accuracy and speech on
target devices before submission.

## Final local results

- 16/16 Node tests passed. Coverage includes auth and role checks, legal balls,
  extras and free hits, tie and chase, rollover, REST history, prediction races,
  ranking ties, chat limits, moderation decisions, summary deduplication,
  stalled AI, unsupported questions and WebSocket replay after five missed balls.
- Production build passed with eight precached entries.
- 8/8 Chromium tests passed including signup, login, prediction submission,
  navigation, live score changes, offline reload, reconnect and layout widths
  320, 390, 768 and 1280 px. A synthetic transcript exposed an error treated as
  a spoken answer. The fix retains the question and separates errors from answers.

## Editorial redesign · 24 December

Production build succeeded. All 10 Chromium checks passed, including new homepage
coverage at 390 and 1366 pixels and match layouts at 320, 390, 768 and 1280.
The browser fixture logged a local MongoDB connection refusal after the last
test during shutdown. The existing backend and load suites were unchanged
and were not rerun for this frontend revision.

## Local follow-up · 24 December

Production build and 10 Chromium tests passed. The previous fixture shutdown
connection warning did not recur. The first Node run exposed a rounded 11-second
Retry-After on a ten-second window. With integer milliseconds and exact boundary
assertions, all 16 Node tests passed. The isolated restart run resumed after
sequence 2. Fifty clients received sequences 4–15 in order (600/600), median
15 ms, p95 25 ms, max 28 ms, max delivery interval 2503 ms. Groq responses were
simulated. No live service acceptance or public deployment took place.

## Gemini migration

17 Node tests passed with isolated MongoDB, including a bounded 503 retry.
Live Gemini checks used synthetic deliveries on a temporary replica set. The
initial run had a timeout and failed the leader check. With minimal reasoning,
the leader was correctly returned as Aarav with 11 runs, four commentary lines
were stored and abusive chat was rejected. Friendly chat passed separately,
including after the retry change. A transient 503 occurred during the checks.
Atlas ping stopped at MongoParseError before authentication. The cluster SRV
lookup also returned ENOTFOUND here. No hosted checks or quota test performed.

## 25 December · Local challenge review

Ran the production build, npm test (18/18), npm run test:browser (12/12)
and npm run test:load against an isolated replica set. Production npm audit
reported zero known vulnerabilities. The browser regression failed before
the fix when commentary preceded ball history. It passed after buffering
lines by sequence. Chromium checks include keyboard focus, pressed state,
score announcements in markup, mobile layouts and offline scorecard reload.
No physical microphone or screen reader was exercised.

Initial load run delivered 600/600 updates with 58 ms maximum. The expanded
test initially had a variable reference error. After correction, restart
resumed after seq 2. All 50 sockets got seq 4–15 (600/600), median 12 ms,
p95 23 ms, max 30 ms from event timestamps, max ball interval 2509 ms.
All disconnected at 15, recovered 16 and 17, then received 18 live.
A separate test matched the settled WebSocket leaderboard to the HTTP response.

Live Gemini spot checks used synthetic deliveries on local MongoDB. Four
deliveries received four lines. Top scorer was Aarav with 11 runs, a future
result was refused, friendly chat returned 201, abuse returned 422 and the
innings recap had three highlights. Automated suites isolate the provider.
These measurements do not cover public hosting, Atlas latency or sustained
Gemini quota. Redis multi-instance support and wicket push are absent.

## Phase 9 extension · 25 December

Production build passed. 19 Node tests and 13 Chromium tests passed.
Redis 7.2.12 on loopback and an isolated MongoDB replica set ran with one
simulator and two Node servers. After changing the secondary test port from
4190 (blocked by Node fetch) to 4201, 25 clients per instance received all
600 expected events for seq 4–15. Median 12 ms, p95 44 ms, worst 46 ms.
Maximum ball interval 2504 ms. All 50 switched servers on reconnect,
replayed 16 and 17, and received 18 live. The sixth chat request was limited
across instances with moderation disabled for the isolated test.

Push tests used temporary VAPID keys, real request encryption, mocked network
delivery and a simulated Chromium push event. Verified opt-in, unsubscribe,
duplicate suppression, invalid destination rejection and expiration cleanup.
Real background delivery on a registered device remains unverified.
Production npm audit reported zero known vulnerabilities.

## 26 December 2026 · UI refresh
Production build succeeded. The local Chromium suite passed 16 tests, including
new 320, 768 and 1366 px cases for theme persistence, password visibility,
feature navigation, footer links and browser history. These checks use an
isolated database and do not verify live AI responses or hosted performance.

Compact match and rankings update, 26 December. Build passed and all 18 Chromium tests passed, including 320 px landing width and rankings navigation.
