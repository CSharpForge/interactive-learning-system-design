# System design, interactive

Sixteen short, visual lessons on how big systems scale and stay up, in English and Arabic.
Watch traffic hit servers, caches and databases on an isometric map, change a setting
(capacity, cache lifetime, replication mode, shard rule, queue size...) and see what breaks.

**[Try it live →](https://system-design.visualizedalgorithms.org)**

![First lesson of System design, interactive: an interactive diagram next to step-by-step notes](docs/screenshot-lesson.png)

## What you'll learn

**1. Handling more traffic**

1. Why systems fall off a cliff
2. Scale up or scale out?
3. How a load balancer shares work

**2. Caching**

4. The cache-aside pattern
5. Expiry and stale data
6. The cache stampede

**3. Data at scale**

7. Replication: copies that survive
8. Sharding: splitting the data
9. Adding a shard without a mess

**4. Staying up**

10. Queues absorb spikes
11. The circuit breaker
12. Find the bottleneck

**5. Going further**

13. Rate limiting
14. Retries without double charging
15. Content delivery networks
16. Health checks and failover

![Course overview with all 16 lessons](docs/screenshot-overview.png)

## Stack

React, TypeScript and Vite. Hash routing, so the static build works on any host.
Tests with Vitest, linting with ESLint, translations with i18next.
Lessons are data: a story generator plus a text file per language (`src/lessons`).

## Develop

```bash
npm install
npm run dev        # local dev server
npm run typecheck && npm run lint && npm test
npm run build      # static site in dist/
```

## Docker

```bash
docker build -t interactive-learning-system-design .
docker run --rm -p 8080:80 interactive-learning-system-design
```

## Notes

The teaching approach (one topic per app, short step-by-step lessons with a visual that
responds to you) is inspired by the interactive learning apps of
[Dilum Sanjaya](https://dilum.dev). All lessons, diagrams and styling here are original.

## License

[MIT](LICENSE). Free and open source.
