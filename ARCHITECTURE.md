# Architecture

```text
React browser → Vite /api proxy (development) → Express → Mongoose → MongoDB
React browser → Express (production assets and API)
```

One Node process serves the built client and API to keep production requests
on the same origin. Scaling the API and static delivery independently would
require separate hosting.

## Data model

No collections exist yet. Authentication will introduce users. Match storage
will follow in the cricket engine phase. Health reports HTTP availability only.
