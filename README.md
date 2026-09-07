# CollabX Ultimate

Real-time collaborative development workspace.

## Quick start

Requirements: Docker Desktop with Compose v2.

```bash
cp .env.example .env
# Change POSTGRES_PASSWORD in .env before sharing or deploying.
docker compose up --build
```

Open [http://localhost:5173](http://localhost:5173).
API health: [http://localhost:4000/health](http://localhost:4000/health)
API health: http://localhost:4000/health


## Local development

```bash
cd apps/api && npm install && npm run dev
cd apps/web && npm install && npm run dev
```

Production images are built by Compose. The API runs from compiled TypeScript and the web client is served by Nginx.

Open two browser tabs to the same demo room and edit the file.

## GitHub upload

From this directory, create an empty GitHub repository and then run:

```bash
git init
git add .
git commit -m "Initial CollabX workspace"
git branch -M main
git remote add origin https://github.com/<owner>/<repository>.git
git push -u origin main
```

Never commit `.env`; use `.env.example` as the configuration template.

## Production roadmap
Authentication/RBAC, durable Yjs snapshots, multi-file CRDT maps, Redis Pub/Sub for horizontal scaling, offline-first sync, comments/chat, version history, sandboxed execution, Tauri desktop and React Native mobile clients.
