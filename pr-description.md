# Pull Request: Support Ticket Management System (Core Tier)

## Summary

Implements a full-stack Support Ticket Management System with PostgreSQL persistence, a Zod-enforced ticket status state machine, a REST API, Jest/Supertest integration tests, and a React + Tailwind CSS v4 dashboard.

- Adds idempotent database schema, seed data, and `npm run db:setup` tooling
- Builds Express API with parameterized queries, validation middleware, and state-machine guards that return `400` on illegal transitions
- Delivers a React dashboard with ticket creation, search/filter, detail drawer, status transitions, comments, and error toast handling
- Includes comprehensive lifecycle documentation (requirements, design, tests, API contract, debugging notes)

## Changes

### Database
- `database/schema.sql` — `users`, `tickets`, `comments` tables with FK constraints and indexes
- `database/seed.sql` — idempotent seed via email-based upsert (users, tickets, comments)
- `scripts/db.js` — CLI for `db:schema`, `db:seed`, `db:setup`

### Backend (`src/`)
- `config/db.js` — `pg` pool with env-based defaults
- `middleware/validate.js` — generic Zod validation middleware
- `validations/ticket.validation.js` — schemas + `ALLOWED_STATUS_TRANSITIONS` state machine
- `models/ticket.model.js` — parameterized SQL (create, list, find, update status, comments)
- `controllers/ticket.controller.js` — handlers with pre-DB state-machine validation
- `routes/ticket.routes.js` — REST endpoints under `/api/tickets`
- `app.js` / `server.js` — Express shell, error handler, server entry point

### Tests
- `tests/ticket-status.test.js` — 5 integration tests (create, valid transition, invalid transition, comment, 404)

### Frontend (`frontend/`)
- `src/App.jsx` — dashboard orchestration with loading states and error toast
- `src/components/` — `CreateTicketForm`, `TicketsList`, `TicketDetailView`, `ErrorToast`
- `src/services/api.js` — fetch wrappers with `ApiError` class
- `src/utils/ticketStatus.js` — status labels, badge colors, transition helpers
- `vite.config.js` — `@tailwindcss/vite` plugin + `/api` proxy to port 5000

### Documentation
- `README.md`, `spec.md`, `requirements-analysis.md`, `acceptance-criteria.md`
- `implementation-plan.md`, `design-notes.md`, `api-contract.md`, `test-strategy.md`
- `code-review-notes.md`, `debugging-notes.md`, `final-ai-usage-summary.md`, `reflection.md`

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/tickets` | Create ticket (defaults to `open`) |
| `GET` | `/api/tickets` | List with `?keyword=` and `?status=` filters |
| `PATCH` | `/api/tickets/:id/status` | Update status (state-machine enforced) |
| `POST` | `/api/tickets/:id/comments` | Add comment |
| `GET` | `/api/tickets/:id/comments` | List comments |

## State Machine

```
open → in_progress | cancelled
in_progress → resolved | cancelled
resolved → closed
closed / cancelled → terminal (no transitions)
```

Illegal transitions return `400 Bad Request`:

```json
{
  "error": "Invalid status transition from 'open' to 'closed'. Allowed transitions: in_progress, cancelled"
}
```

## Test Plan

- [x] `npm run db:setup` — schema and seed apply without errors
- [x] `npm test` — 5/5 integration tests pass
- [x] `npm start` — API responds on port 5000
- [x] `cd frontend && npm run dev` — dashboard loads with Tailwind styles
- [x] Create ticket via UI — appears in list with `open` status
- [x] Valid transition (`open` → `in_progress`) — updates in drawer and list
- [x] Invalid transition (`open` → `closed`) — red error toast with backend message
- [x] Add comment on ticket — appears in timeline
- [x] Keyword search and status filter — list updates correctly
- [x] `curl` invalid PATCH — returns `400` with state-machine error text

## Known Gaps

- `cancelled` status allowed by Zod but not yet in PostgreSQL `CHECK` constraint
- No authentication — frontend uses hardcoded user IDs for demo
- Vite production build requires Node.js 18+ (dev server works on Node 16)

## Setup

```bash
npm install
createdb support_ticket_management_system
# Create .env with PGHOST, PGPORT, PGUSER, PGDATABASE, PGPASSWORD (see README.md)
npm run db:setup
npm start

cd frontend && npm install && npm run dev
```
