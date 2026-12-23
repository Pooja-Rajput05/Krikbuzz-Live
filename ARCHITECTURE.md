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
