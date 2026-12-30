# medlabs · Demo v0.2

Fictional independent chemist demonstration, hosted privately. The Next.js static export is served by a Cloudflare Worker, which also exposes same-origin test endpoints backed by Cloudflare D1.

- **Landing, Home, About**: shared navigation and footer. Home offers guest medicine availability and symptoms enquiries, plus an optional demo account for sample prescriptions and fictional lab slot requests.
- **Saved requests**: a read-only customer view of persisted test references.
- **Staff demo**: branch-scoped queue; type, status and reference filters; test role labels; Submitted → Under review → Closed and timestamped activity. Role labels never grant access.
- The Site platform identifies the visitor. The demo account adds a one-hour, browser-bound session; it does not create a real account or collect credentials. One demo browser session is active per Site visitor. Fixture slots are illustrative and never booked. Real symptoms, prescriptions, contact details, payments and third-party notifications are out of scope. The offline brand study is separate.

The existing lockfile pins framework dependencies. Use Node 24 and npm, then run:

```sh
npm ci
node scripts/test-queue.mjs
npm run build
node scripts/package-worker.mjs
node --check dist/server/index.js
```

The API integration test uses Node SQLite to apply the real additive migrations and exercise the Worker with isolated synthetic visitors. The exported HTML can be previewed separately, but real persistence needs the Site Worker, platform sign-in and D1 binding. Source files are under `app/`, `worker/` and `drizzle/`.

Before a real launch: verify branch and licence details, agree who handles requests and response times, and complete medical workflow, privacy, access, document handling, retention and security review. Do not change sharing or start collecting medical data as part of this release.

For an executable local demo, run `npm run dev` after building and packaging, then open `http://localhost:3000`. It uses an isolated, in-memory SQLite test database that resets when the process stops; the hosted demo retains requests in D1. After building and packaging, `npm test` checks both the request API and the exported pages.
