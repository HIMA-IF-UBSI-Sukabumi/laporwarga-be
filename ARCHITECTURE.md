# Hexagonal Architecture (Ports & Adapters)

This project follows **Hexagonal Architecture** organized by feature module under `src/modules/`.

## Directory Structure

```text
src/
├── main.ts
├── app.module.ts
├── shared/
│   ├── domain/
│   │   └── domain-error.ts              # Framework-agnostic domain errors
│   └── infrastructure/
│       └── http/
│           └── domain-exception.filter.ts
└── modules/
    └── <feature>/                       # e.g. health, reports, users
        ├── domain/                      # Entities, Value Objects, Domain Errors, Outbound Ports
        ├── application/                 # Use Cases (orchestrate domain + ports)
        ├── infrastructure/
        │   ├── adapters/                # Outbound Adapters (DB repositories, external clients)
        │   └── http/                    # Inbound Adapters (NestJS Controllers, request/response DTOs)
        └── <feature>.module.ts          # NestJS DI wiring (binds Port tokens -> Adapters)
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
