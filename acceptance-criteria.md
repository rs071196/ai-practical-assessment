# Acceptance Criteria

## Support Ticket Management System — Core Tier

**Status:** All core criteria met  
**Verified:** July 20, 2026

---

## Core Requirements

### Ticket Creation

- [x] `POST /api/tickets` creates a ticket and returns `201 Created`
- [x] New tickets default to `open` status
- [x] Response includes `id`, `title`, `description`, `priority`, `status`, `created_by`, and timestamps
- [x] Frontend **Create Ticket** form submits to the API and refreshes the ticket list
- [x] Zod validates required fields (`title`, `description`, `created_by`) before persistence

### Database Persistence

- [x] PostgreSQL schema defines `users`, `tickets`, and `comments` tables with foreign keys
- [x] `database/schema.sql` is idempotent (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`)
- [x] `database/seed.sql` loads sample users, tickets, and comments without ID collisions
- [x] `npm run db:setup` applies schema and seed in one command
- [x] All queries use parameterized statements via `pg` pool (`ticket.model.js`)
- [x] Comment creation uses a database transaction with `FOR UPDATE` row lock

### State-Machine Validation

- [x] `open` → `in_progress` succeeds (`200`)
- [x] `open` → `closed` is blocked (`400`) with a descriptive error message
- [x] `in_progress` → `resolved` and `in_progress` → `cancelled` are the only exits from `in_progress`
- [x] `resolved` → `closed` is the only exit from `resolved`
- [x] `closed` and `cancelled` are terminal — no further transitions allowed
- [x] Validation runs in the controller **before** `UPDATE` SQL executes
- [x] Error response shape: `{ "error": "<message>" }`
- [x] Frontend displays `400` state-machine errors in a prominent red toast banner

### Keyword Search & Status Filter

- [x] `GET /api/tickets?keyword=<term>` searches title and description via `ILIKE`
- [x] `GET /api/tickets?status=<status>` filters by exact status match
- [x] Keyword and status filters can be combined
- [x] Frontend search input debounces at 250 ms before re-fetching
- [x] Frontend status dropdown filters the ticket list in real time

---

## Additional Criteria (Implemented Beyond Core)

### Comments

- [x] `POST /api/tickets/:id/comments` appends a comment and returns `201`
- [x] `GET /api/tickets/:id/comments` returns comment timeline for a ticket
- [x] Comment on missing ticket returns `404`

### Frontend Dashboard

- [x] Grid layout: Create Ticket form alongside Tickets List
- [x] Side drawer opens on ticket click with metadata, status selector, and comments
- [x] Status badge colors: Open (blue), In Progress (purple), Resolved (green), Closed/Cancelled (gray)
- [x] Loading indicators for tickets, comments, status updates, and form submissions
- [x] Tailwind CSS v4 utility classes render correctly via `@tailwindcss/vite`

### Testing

- [x] Jest + Supertest integration suite passes (`npm test` — 5/5 tests)
- [x] Tests use isolated database state (`TRUNCATE` per test)
- [x] State-machine boundary case explicitly tested (`open` → `closed` = `400`)

### Documentation & Tooling

- [x] Root `README.md` with setup instructions and state-machine diagram
- [x] `scripts/db.js` CLI for schema/seed operations
- [x] Vite dev proxy forwards `/api` to `http://localhost:5000`

---

## Verification Commands

```bash
# Database
npm run db:setup

# Backend tests
npm test

# Manual API check
curl http://localhost:5000/api/tickets

# Frontend
cd frontend && npm run dev
```

---

## Known Gaps

| Item | Status | Notes |
|------|--------|-------|
| `cancelled` in DB `CHECK` constraint | Partial | Zod allows it; schema constraint does not yet include `cancelled` |
| Authentication | Out of scope | Hardcoded user IDs in frontend |
| `PUT` method for status update | N/A | Implementation uses `PATCH /api/tickets/:id/status` |
