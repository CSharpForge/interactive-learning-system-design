# system-design — System design, interactive

Follows the standard in `../CLAUDE.md` (same approach as the Dilum Sanjaya style:
one topic, short visual lessons, original content). Only app-specific notes live here.

- Topic: system design. Live at https://system-design.visualizedalgorithms.org. Route topic id: `system-design`.
- Accent color: orange (`--accent` in `src/styles/tokens.css`, light + dark values).
- Languages: English (source) and Arabic (RTL). The Arabic should be reviewed by a native speaker.
- 16 lessons in 5 chapters (see `src/lessons/index.ts`):
  1. Handling more traffic: latency vs load (capacity slider), scale up or out (select), load balancing (strategy select).
  2. Caching: cache-aside (hit toggle), expiry and stale data (TTL slider), cache stampede (lock toggle).
  3. Data at scale: replication (async/sync), sharding (range/hash), consistent hashing (modulo/ring).
  4. Staying up: queues (toggle + workers), circuit breaker (toggle), find the bottleneck (sandbox: 2 sliders, 2 toggles).
- Scenes: `ChartScene` (response time vs load; used once), `RouteScene`, `FleetScene` (hub + up to 4 parts,
  with cubes for queued work), `SequenceScene` (up to 3 machines) and `StackScene` (unused here, kept in the engine).
  The latency curve is `latencyAt` in `src/story/latency.ts`.
- Adding a lesson: write its story in `src/lessons/<chapter>.ts`, register it in `src/lessons/index.ts`,
  add `lessons/text/<id>.en.json` and `.ar.json`. `npm test` tells you exactly which keys are missing.
- Lint is ESLint on purpose: `oxlint` crashes on CPUs without AVX2. TypeScript is pinned to 6.0.x
  because typescript-eslint does not support 7 yet.
- Deploy: `./deploy.sh` (CI builds the image, the shared script in CSharpForge/app-deploy runs container `ila-system-design` on 192.168.0.200 behind NPM; `--rollback`, `--status`). Runbook: `../CLAUDE.md`.

## Books
Lessons are based on: Designing Data-Intensive Applications (Kleppmann), Site Reliability Engineering (Google). See `src/lessons/sources.ts` and the parent CLAUDE.md, "Books first".
