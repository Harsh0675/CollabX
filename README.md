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

## Local development

```bash
cd apps/api && npm install && npm run dev
cd apps/web && npm install && npm run dev
```

Production images are built by Compose. The API runs from compiled TypeScript and the web client is served by Nginx.

Open two browser tabs to the same demo room and edit the file.

## Deploy online

The repository includes a Render Blueprint in [render.yaml](render.yaml). In Render, choose **New > Blueprint**, connect this GitHub repository, and apply the Blueprint. It provisions the web app, API, PostgreSQL, and Redis. Update `CORS_ORIGIN` if you use a custom domain.

GitHub Pages deployment for the frontend is optional and off by default. To turn it on: set **Settings > Pages > Source** to **GitHub Actions**, then add two repository variables: `ENABLE_PAGES` = `true`, and `VITE_WS_URL` = the public WebSocket URL of the deployed API (such as `wss://collabx-api.onrender.com`). The next push to `main` publishes the frontend at `https://harsh0675.github.io/CollabX/`.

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
