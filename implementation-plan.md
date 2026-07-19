# Implementation Plan

## Support Ticket Management System — Task Breakdown

**Approach:** Test-driven, bottom-up (database → API → tests → frontend)

---

## Phase 1: Database Layer

| # | Task | Output | Status |
|---|------|--------|--------|
| 1.1 | Design `users`, `tickets`, `comments` table schema with FK constraints | `database/schema.sql` | Done |
| 1.2 | Add indexes on foreign keys and `tickets.status` | `database/schema.sql` | Done |
| 1.3 | Write idempotent seed data (users, tickets, comments) | `database/seed.sql` | Done |
| 1.4 | Configure `pg` connection pool with env-based defaults | `src/config/db.js` | Done |
| 1.5 | Create CLI script for schema/seed application | `scripts/db.js` | Done |
| 1.6 | Add npm scripts: `db:schema`, `db:seed`, `db:setup` | `package.json` | Done |
| 1.7 | Fix seed ID collisions (email-based upsert instead of hardcoded IDs) | `database/seed.sql` | Done |

---

## Phase 2: Express Application Shell

| # | Task | Output | Status |
|---|------|--------|--------|
| 2.1 | Initialize Express with `express.json()` and `cors()` | `src/app.js` | Done |
| 2.2 | Mount API routes under `/api/tickets` | `src/app.js` | Done |
| 2.3 | Implement global error handler returning `{ error: message }` | `src/app.js` | Done |
| 2.4 | Create HTTP server entry point with `PORT` env (default 5000) | `src/server.js` | Done |
| 2.5 | Build generic Zod validation middleware for body/params/query | `src/middleware/validate.js` | Done |

---

## Phase 3: Validation & State Machine

| # | Task | Output | Status |
|---|------|--------|--------|
| 3.1 | Define `ticketStatusSchema` enum | `src/validations/ticket.validation.js` | Done |
| 3.2 | Implement `ALLOWED_STATUS_TRANSITIONS` map | `src/validations/ticket.validation.js` | Done |
| 3.3 | Build `createUpdateTicketStatusSchema(currentStatus)` factory | `src/validations/ticket.validation.js` | Done |
| 3.4 | Add schemas for create ticket, list query, comment, and params | `src/validations/ticket.validation.js` | Done |
| 3.5 | Wire validation into routes via `validate()` middleware | `src/routes/ticket.routes.js` | Done |

---

## Phase 4: Data Access & API Layer

| # | Task | Output | Status |
|---|------|--------|--------|
| 4.1 | Write parameterized SQL: create, list (search/filter), find by ID | `src/models/ticket.model.js` | Done |
| 4.2 | Write parameterized SQL: update status, add/list comments | `src/models/ticket.model.js` | Done |
| 4.3 | Implement controller handlers with state-machine guard before DB write | `src/controllers/ticket.controller.js` | Done |
| 4.4 | Define REST routes: POST, GET, PATCH status, POST/GET comments | `src/routes/ticket.routes.js` | Done |

---

## Phase 5: Integration Tests (TDD)

| # | Task | Output | Status |
|---|------|--------|--------|
| 5.1 | Configure Jest with `--runInBand` for sequential DB access | `package.json` | Done |
| 5.2 | Write test: create ticket defaults to `open` (`201`) | `tests/ticket-status.test.js` | Done |
| 5.3 | Write test: valid transition `open` → `in_progress` (`200`) | `tests/ticket-status.test.js` | Done |
| 5.4 | Write test: invalid transition `open` → `closed` (`400`) | `tests/ticket-status.test.js` | Done |
| 5.5 | Write test: add comment (`201`) and missing ticket (`404`) | `tests/ticket-status.test.js` | Done |
| 5.6 | Implement API layer to make all 5 tests pass | `src/` | Done |

---

## Phase 6: React Frontend

| # | Task | Output | Status |
|---|------|--------|--------|
| 6.1 | Scaffold Vite + React project in `frontend/` | `frontend/` | Done |
| 6.2 | Configure Tailwind CSS v4 via `@tailwindcss/vite` plugin | `frontend/vite.config.js`, `index.css` | Done |
| 6.3 | Configure Vite proxy for `/api` → `localhost:5000` | `frontend/vite.config.js` | Done |
| 6.4 | Build API service layer with `ApiError` class | `frontend/src/services/api.js` | Done |
| 6.5 | Build status helpers (badges, labels, transition map) | `frontend/src/utils/ticketStatus.js` | Done |
| 6.6 | Build `CreateTicketForm` component | `frontend/src/components/CreateTicketForm.jsx` | Done |
| 6.7 | Build `TicketsList` with search and status filter | `frontend/src/components/TicketsList.jsx` | Done |
| 6.8 | Build `TicketDetailView` side drawer with status selector and comments | `frontend/src/components/TicketDetailView.jsx` | Done |
| 6.9 | Build `ErrorToast` for `400` state-machine errors | `frontend/src/components/ErrorToast.jsx` | Done |
| 6.10 | Wire dashboard in `App.jsx` (grid layout, drawer, loading states) | `frontend/src/App.jsx` | Done |

---

## Phase 7: Debugging & Hardening

| # | Task | Output | Status |
|---|------|--------|--------|
| 7.1 | Fix `db.js` missing default database name (fell back to OS username) | `src/config/db.js`, `.env` | Done |
| 7.2 | Fix Tailwind v4 utility classes not generating (invalid `@source` + vite config) | `index.css`, `vite.config.js` | Done |
| 7.3 | Fix seed script ID collisions with test data | `database/seed.sql` | Done |
| 7.4 | Write root `README.md` | `README.md` | Done |

---

## Dependency Graph

```
Phase 1 (DB)
    ↓
Phase 2 (Express Shell) + Phase 3 (Validation)
    ↓
Phase 4 (Models + Controllers + Routes)
    ↓
Phase 5 (Integration Tests) ← validates Phase 4
    ↓
Phase 6 (Frontend) ← consumes Phase 4 API
    ↓
Phase 7 (Debug + Docs)
```

---

## Estimated vs. Actual

| Phase | Planned Approach | Outcome |
|-------|-----------------|---------|
| Database | Schema-first, idempotent SQL | Completed with email-based seed fix |
| API | TDD — tests before routes | 5/5 tests passing |
| Frontend | Component-driven, service layer separation | Dashboard with drawer + error toast |
| Debugging | Iterative — fix config issues as discovered | Tailwind v4 + DB defaults resolved |
