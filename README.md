# Rukun

A family coordination app (Expo + Hono on Cloudflare), built for the DEPD course, Sprint 1.

## Layout

- `apps/api` — Hono v5 Worker, D1, one Durable Object per family for sockets.
- `apps/mobile` — Expo SDK 58, expo-router.
- `docs/` — sprint plan and how we work.

## Run locally

- `npm install`
- `npm run dev:api` — wrangler dev, local D1, port 8787.
- `npm run android -w mobile` — dev build + Metro on port 8090; port 8081 is reserved for another project.
- `npm run check` — types + API tests.

## Docs

- [Sprint 1 plan](docs/sprint-1/plan.md)
- [How we work](docs/how-we-work.md)
