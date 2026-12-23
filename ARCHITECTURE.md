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
