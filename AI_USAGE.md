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

26 December · Codex redesigned the landing and account pages, added theme
persistence, navigation and footer shortcuts, reviewed responsive screenshots
and extended Chromium tests for the new controls and routing.

26 December · Codex restyled fan messages and match Q&A, verified two real
Gemini answers and a moderated chat post in the private preview, and checked
the narrow mobile layout.

26 December · Codex refined responsive match and rankings layouts from
user screenshots, tested narrow widths and inspected empty and populated
rankings. The populated layout used a browser fixture only.

26 December · Generated an original floodlit stadium illustration with OpenAI image generation. Codex integrated it in the landing hero with scores from the simulator.

26 December · Codex added the commentary views, updated processing order,
and verified live Gemini lines and WebSocket updates in the cloud preview.

26 December · Codex revised the home match overview, fan cards and footer.
Compared chart totals with the simulator score and reviewed both palettes.

26 December · Codex diagnosed a preview loading report and added a browser
test for a simulated HTML 401 followed by successful match recovery.

Codex implemented and tested frontend match review, filters and chase visuals. The [reference project](https://github.com/ShanuPrajapati12005/krikbuzz-live) informed feature selection. The implementation uses our T20 data and existing design system.
