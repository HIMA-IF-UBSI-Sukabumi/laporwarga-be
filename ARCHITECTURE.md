# Hexagonal Architecture (Ports & Adapters)

This project follows **Hexagonal Architecture** organized by feature module under `src/modules/`, alongside a React frontend under `files/web/` and Docker/Nginx orchestration under `ops/`.

## Directory Structure

```text
.
├── files/web/                           # React + Vite frontend
├── ops/
│   ├── local/                           # Local Dockerfiles & Nginx dev reverse proxy
│   └── production/                      # Production multi-stage Dockerfiles & Nginx config
├── src/
│   ├── main.ts                          # Bootstrap & global `/api` prefix
│   ├── app.module.ts                    # Root composition module
│   ├── shared/
│   │   ├── domain/
│   │   │   └── domain-error.ts          # Framework-agnostic domain errors
│   │   └── infrastructure/
│   │       ├── database/
│   │       │   └── database.module.ts   # Global Drizzle + PostgreSQL connection
│   │       └── http/
│   │           └── domain-exception.filter.ts
│   └── modules/
│       └── <feature>/                   # e.g. health, reports, users
│           ├── domain/                  # Entities, Value Objects, Domain Errors, Outbound Ports
│           ├── application/             # Use Cases (orchestrate domain + ports)
│           ├── infrastructure/
│           │   ├── adapters/            # Outbound Adapters (DB repositories, external clients)
│           │   └── http/                # Inbound Adapters (NestJS Controllers, DTOs)
│           └── <feature>.module.ts      # NestJS DI wiring (binds Port tokens -> Adapters)
└── test/                                # E2E tests (Vitest + Supertest)
```

## Dependency Rules

1. **`domain/`** — Pure TypeScript only. Zero imports from `@nestjs/*`, ORMs, or `infrastructure/`.
2. **`application/`** — Depends on `domain/` (and `@nestjs/common` for `@Injectable()` / `@Inject()`). Injects outbound ports by `Symbol` token, never concrete adapters.
3. **`infrastructure/`** — Implements outbound ports (`infrastructure/adapters/`) and exposes inbound transport (`infrastructure/http/`). Depends on `application/` and `domain/`.
4. **`<feature>.module.ts`** — Composition root for the module. Binds `PORT_TOKEN` to `ConcreteAdapter` via `useClass`.

## Adding a New Feature Module

1. Create `src/modules/<feature>/domain/` with domain types and port interfaces + `Symbol` tokens.
2. Create `src/modules/<feature>/application/` with use cases that inject those port tokens.
3. Create `src/modules/<feature>/infrastructure/adapters/` for persistence/external integrations and `infrastructure/http/` for controllers.
4. Wire everything in `src/modules/<feature>/<feature>.module.ts` and import it in `src/app.module.ts`.
5. Remember ESM import rules: all relative imports must end with `.js` (e.g. `./health.port.js`).
