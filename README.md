# LaporWarga

Full-stack web application combining a **NestJS** backend (Hexagonal Architecture + Drizzle ORM + PostgreSQL) and a **React + Vite** frontend served behind **Nginx** on a single port.

## Project Structure

- `src/` — NestJS backend (Hexagonal Architecture, see [ARCHITECTURE.md](./ARCHITECTURE.md))
- `files/web/` — React + Vite + Tailwind frontend
- `ops/` — Local & production Dockerfiles and Nginx reverse proxy configs
- `docker-compose.local.yaml` — Local dev stack (`postgres`, `app`, `web`, `nginx`)
- `docker-compose.production.yaml` — Production stack (`postgres`, `app`, `web`)

## Quick Start (Docker)

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Start all services:
   ```bash
   make serve
   # or without make:
   docker compose -f docker-compose.local.yaml -p laporwarga up -d --build
   ```
3. Open the app:
   - **Frontend:** `http://localhost:8080/`
   - **Backend Health Check:** `http://localhost:8080/api/health`

### Useful Commands

```bash
make ps          # Check container status
make logs        # Follow container logs
make shell-app   # Open shell in backend container
make shell-web   # Open shell in frontend container
make down        # Stop all containers
make sync-web    # Pull latest frontend updates via git subtree
```

## Local Development (Without Docker)

```bash
# Backend
npm install
npm run lint
npm run build
npm test
npm run test:e2e
```
