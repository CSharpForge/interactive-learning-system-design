# System design, interactive

Sixteen short, visual lessons on how big systems scale and stay up, in English and Arabic.
Watch traffic hit servers, caches and databases on an isometric map, change a setting
(capacity, cache lifetime, replication mode, shard rule, queue size...) and see what breaks.

Live: https://system-design.visualizedalgorithms.org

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
