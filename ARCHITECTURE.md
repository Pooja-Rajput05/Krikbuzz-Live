# Architecture

```text
React browser → Vite /api proxy (development) → Express → Mongoose → MongoDB
React browser → Express (production assets and API)
```

One Node process serves the built client and API to keep production requests
on the same origin. Scaling the API and static delivery independently would
require separate hosting.

## Data model

Users have a unique normalized email, display name, bcrypt password hash,
role (fan or admin) and timestamps. MongoDB enforces uniqueness on concurrent
signups. JWTs carry a user ID. The authentication middleware reads the current
role from MongoDB on each protected request. This adds a lookup but makes role
changes effective without waiting for token expiry.

## Delivery lifecycle

Timer or admin request → single-process queue → scoring engine → MongoDB transaction.

The matches document stores the current scorecards and sequence. Each transaction
updates it and inserts a ball with a unique (matchId, seq) index. The gameId
increments on restart of play after a result. Sequence numbers never reset.
History reads capture an upper sequence and stream through it in index order.
Keeping all deliveries supports replay but storage grows continuously. Run one
simulator instance to avoid multiplying the delivery rate.

## WebSocket replay

The simulator publishes after the transaction returns. The single Node process
serializes each live ball once and shares it within its match room. A new fan
buffers live events before reading the current committed sequence. An indexed
cursor replays the missing range through that cutoff. The server skips duplicate
sequences, drains buffered events synchronously, then switches to live mode.
A gap forces reconnection. The browser must retain its last processed sequence.

Replay pauses above 256 KiB queued for up to ten seconds. More than 512 pending
live events or a send queue above 1 MiB triggers a reconnect. Every 30 seconds
the server pings fans and terminates those that missed the previous pong.
The in-memory hub only covers one server instance.

## Predictions

A unique index covers match, game, innings, over and user. A prediction transaction
increments a version on the match document shared with the simulator. Concurrent
writes conflict and retry against current eligibility. This trades write throughput
for a clear lock boundary. The final delivery settles pending predictions in its
transaction. Rankings aggregate settled points per game after commit, outside the
delivery queue. WebSocket updates are snapshots. HTTP recovers missed snapshots.

## Fan chat

Each message stores the authenticated account ID, display name at send time,
match ID, text and timestamp. The match, timestamp and ID index supports recent
history across demo loops. Only persisted messages reach the match room.
Chat history is independent of ball sequence replay. The per-account sliding
window runs in memory on one process and resets on restart. Multiple instances
would require shared limits. Moderation belongs before the database insert.

## AI boundaries

The single simulator process runs an independent worker over balls with missing
commentary. It checks batch length and sequence alignment, saves each line
conditionally and publishes the update. Failures back off to 60 seconds. The
oldest pending batch is retried first, so persistent failures delay newer lines.
The prompt restricts content to delivery facts. Text accuracy needs evaluation.

Chat requires an explicit allow decision before insertion. The question model
can select only a validated intent. Server code computes and formats the answer
from a match snapshot and caps delivery queries at its sequence. No generated
queries or free-form model statistics execute or appear in answers.

## React client

Live pages share a connection. Start with the demo snapshot and subscribe from
its sequence. Apply ball scores immediately and refresh detailed player totals
over HTTP. Reconnect with exponential backoff from the last processed ball.
Refresh chat, rankings and recent commentary on subscription. The browser keeps
320 deliveries and 50 messages. History remains in MongoDB. Per-ball snapshot
requests trade additional API reads for keeping scoring rules on the server.

## Voice, offline scorecards and summaries

Speech recognition fills an editable field. Only submission invokes match Q&A.
Workbox precaches build assets and excludes API and socket navigation fallbacks.
IndexedDB stores one demo scorecard. The online event remounts the live session.

A completed innings triggers asynchronous fact extraction from sequenced balls.
Groq selects a lead and three distinct highlight indices. The server formats the
recap from the selected facts. A unique match/game/innings index prevents duplicate
records. Failed jobs retry three times. Startup revisits the last four innings.
