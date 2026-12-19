# FluentPilot (SpeakFlow AI)

A voice-first AI English speaking coach. Real-time conversation practice with grammar correction,
pronunciation feedback, vocabulary coaching, and interview/workplace communication training — built
as a modular monolith designed to scale into independent services.

## Status

Phase 1 (Foundation) complete: monorepo scaffold, containerized Postgres/Redis, FastAPI backend,
JWT authentication.

Phase 2 (AI Foundation) complete: provider-agnostic AI orchestrator (`services/ai`) with
Groq → Gemini → Ollama fallback chains, wired into the API.

Phase 3 (Voice System) v1 complete: turn-based push-to-talk voice conversation — record in the
browser, transcribe (Groq → Gemini → local Whisper), reply via the text orchestrator, synthesize
speech (local Piper first, Groq → Gemini as backups), play it back, with an in-app panel showing
remaining Groq API quota. Whisper and Piper run offline on the CPU, so speaking keeps working when
the cloud free tiers run out (models are downloaded once: see `services/ai/README.md`).
Stateless v1, no real-time streaming yet — see
[`docs/adr-0001-voice-v1-scope.md`](docs/adr-0001-voice-v1-scope.md).

## Stack

| Layer            | Technology |
|-------------------|------------|
| Web               | React, TypeScript, Vite, Tailwind, shadcn/ui, Zustand, TanStack Query |
| Mobile            | React Native, Expo, TypeScript |
| API               | Python, FastAPI, SQLAlchemy (async), Alembic, Pydantic |
| Database          | PostgreSQL |
| Cache             | Redis |
| Background jobs   | Celery |
| Storage           | Supabase Storage |
| Auth              | JWT (access + rotating refresh tokens), OAuth-ready |
| AI                | Groq (primary) → Gemini (secondary) → Ollama (fallback), behind a provider-agnostic orchestrator |

## Monorepo layout

```
apps/
  web/       React web app
  mobile/    Expo mobile app
  api/       FastAPI backend
packages/
  shared/    Shared types/config across apps
services/
  ai/        AI orchestrator + provider adapters (Groq / Gemini / Ollama)
infra/
  docker/    Docker Compose for local dev
docs/        Architecture and design notes
```

## Local development — API

```bash
cd apps/api
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
copy .env.example .env   # fill in real secrets
alembic upgrade head
uvicorn src.main:app --reload
```

Or via Docker Compose (brings up Postgres + Redis + API):

```bash
copy .env.example .env
docker compose -f infra/docker/docker-compose.yml up --build
```

Run tests (no external services required — uses an in-memory SQLite DB):

```bash
cd apps/api
pytest
```

## Local development — AI orchestrator

```bash
cd services/ai
pip install -e ".[dev]"
pytest   # fake providers only, no API key required
```

See [`services/ai/README.md`](services/ai/README.md) for the orchestrator architecture and how
to run a real-provider smoke test.

## Use it from your phone or laptop (Tailscale)

Docker runs the whole app on this PC; Tailscale gives your own devices, and
nobody else, an HTTPS address for it (browsers only allow the microphone over
HTTPS).

1. Start everything from `infra/docker`:
   `docker compose --env-file ../../.env up -d --build`
   The app is now at http://localhost:8300 on this PC.
2. Install Tailscale (https://tailscale.com/download) on this PC, your laptop
   and your phone, and sign in to the same account on each.
3. On this PC, once: `tailscale serve --bg 8300`
   It prints the address, like `https://<pc-name>.<tailnet>.ts.net`. The first
   time, Tailscale may ask you to turn on HTTPS for your tailnet in its admin page.
4. Open that address on the laptop or phone (Tailscale must be connected there).

The PC must be on, with Docker running, for the other devices to reach it.
Postgres, Redis and the API listen on this PC only (127.0.0.1).

### Updating the running app

The containers run a copy of the code taken when they were built, so editing
files on this PC doesn't change the app your devices use until you rebuild.
From `infra/docker`, after pulling or changing code:

```
docker compose --env-file ../../.env up -d --build
```

Only the downloaded voice/speech models (`services/ai/models`) are shared into
the API container, read-only. For day-to-day development use the hot-reloading
servers above instead (`uvicorn --reload`, `npm run dev`).

### Keeping it running

- Every container restarts if it crashes, and on boot once Docker starts.
- `docker compose --env-file ../../.env ps` shows each one's health; the API,
  web, Postgres and Redis report `(healthy)` when they answer.
- Logs are capped at 3 x 10 MB per container
  (`docker compose --env-file ../../.env logs --tail 100 api`).
- Rate limits count per account, so one signed-in user hitting a limit doesn't
  block anyone else; sign-in and registration are limited per device address.

## Database backups

The `backup` service in `infra/docker/docker-compose.yml` saves the database to
`backups/` at the repo root when it starts and then once a day, keeping 14 days
(`BACKUP_DIR`, `BACKUP_INTERVAL_HOURS`, `BACKUP_KEEP_DAYS` in `.env`). Backups on
the same disk don't survive a disk failure: set `BACKUP_DIR` to a OneDrive or
Google Drive folder to keep a copy elsewhere. File names use UTC time.

To restore one (this replaces the current data), from `infra/docker`:

```
docker compose --env-file ../../.env stop api
docker compose --env-file ../../.env exec -T postgres pg_restore -U fluentpilot -d fluentpilot --clean --if-exists --no-owner < ../../backups/fluentpilot_<date>.dump
docker compose --env-file ../../.env start api
```

## Roadmap

1. **Foundation** — monorepo, Docker, FastAPI, PostgreSQL, JWT auth
2. **AI Foundation** — provider-agnostic AI orchestrator (Groq / Gemini / Ollama)
3. **Voice System** — STT/TTS conversation pipeline (v1: turn-based; real-time streaming is a fast-follow)
4. **English Coach Modules** — grammar, vocabulary, pronunciation, accent, interview, workplace
5. **Mobile App** — Expo client
6. **Production Optimization** — caching, rate limiting, cost monitoring, deployment hardening
