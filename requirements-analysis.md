# Requirements Analysis

## Project

**Support Ticket Management System** — Core Tier  
**Candidate:** Raja Sharma  
**Assessment Period:** July 19–20, 2026

---

## Functional Requirements

### Ticket Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | Users can create support tickets with a title, description, priority, and creator reference | Must |
| FR-02 | New tickets must default to `open` status | Must |
| FR-03 | Users can list all tickets with optional keyword search across title and description | Must |
| FR-04 | Users can filter tickets by status (`open`, `in_progress`, `resolved`, `closed`, `cancelled`) | Must |
| FR-05 | Users can view ticket details including metadata and comment history | Must |
| FR-06 | Users can update ticket status only through allowed state-machine transitions | Must |
| FR-07 | Users can append comments to existing tickets | Must |

### State Machine

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-08 | `open` may transition to `in_progress` or `cancelled` | Must |
| FR-09 | `in_progress` may transition to `resolved` or `cancelled` | Must |
| FR-10 | `resolved` may transition to `closed` | Must |
| FR-11 | `closed` and `cancelled` are terminal states — no further transitions | Must |
| FR-12 | Illegal transitions must be rejected before any database write | Must |

### Data Persistence

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-13 | All ticket, user, and comment data must persist in PostgreSQL | Must |
| FR-14 | Schema and seed scripts must be idempotent (safe to re-run) | Must |
| FR-15 | Foreign key relationships must be enforced between users, tickets, and comments | Must |

### API

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-16 | REST API must expose ticket CRUD operations and comment endpoints under `/api/tickets` | Must |
| FR-17 | Invalid input must return `400 Bad Request` with a readable error message | Must |
| FR-18 | Missing resources must return `404 Not Found` | Must |

### Frontend Dashboard

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-19 | Dashboard must display a create-ticket form and a filterable ticket list | Must |
| FR-20 | Clicking a ticket must open a detail drawer with metadata, status selector, and comments | Must |
| FR-21 | Backend validation errors (especially state-machine `400` responses) must be surfaced in the UI | Must |

---

## Non-Functional Requirements

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-01 | **Security** — SQL injection prevention via parameterized queries | `pg` `$1`, `$2` placeholders in `ticket.model.js` |
| NFR-02 | **Validation** — All inbound request bodies and params validated before service layer | Zod schemas + `validate.js` middleware |
| NFR-03 | **Separation of concerns** — No raw SQL in controllers; no fetch calls in presentational components | Model / controller / service layer split |
| NFR-04 | **Connection management** — Database connections managed via pool, not ad-hoc clients | `pg.Pool` in `config/db.js` |
| NFR-05 | **Testability** — State-machine rules verified by automated integration tests | Jest + Supertest suite |
| NFR-06 | **Developer experience** — Single-command database setup and clear environment configuration | `npm run db:setup`, `.env` file |
| NFR-07 | **UI responsiveness** — Dashboard usable on desktop with loading and error states | Tailwind CSS v4, loading spinners, error toast |
| NFR-08 | **CORS-free local dev** — Frontend proxies API calls to backend | Vite proxy in `frontend/vite.config.js` |

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| Transition `open` → `closed` directly | `400` with message listing allowed transitions |
| Transition from `closed` or `cancelled` | `400` — terminal state message |
| Comment on non-existent ticket (`id=99999`) | `404 Ticket not found` |
| Create ticket with missing title or description | `400` Zod validation error |
| Create ticket with invalid `created_by` (FK violation) | `500` database error (no orphan tickets) |
| Search with empty keyword | Returns all tickets (no filter applied) |
| Re-run seed script on populated database | Idempotent — no duplicate tickets or users |
| Seed script run after integration tests created users | Email-based upsert avoids ID collision failures |
| Status filter with empty value | Returns all statuses |
| Frontend status dropdown on terminal ticket | Dropdown hidden; message shown instead |

---

## User Assumptions

1. **Single-tenant demo environment** — No authentication or role-based access control is implemented. The UI uses hardcoded `created_by` IDs (customer `#4`, agent `#2`) matching seed data.
2. **Internal support staff** — Agents and admins manage tickets; customers create them. Role values exist in the database but are not enforced at the API layer.
3. **English-only UI** — All labels, error messages, and seed content are in English.
4. **Local development** — PostgreSQL runs on `localhost`; backend on port `5000`; frontend on port `5173`.
5. **Snake_case API values** — Status and priority values use lowercase snake_case (`in_progress`, not `In Progress`) in API payloads.
6. **`cancelled` status** — Valid in the Zod state machine and frontend, but the database `CHECK` constraint currently allows only `open`, `in_progress`, `resolved`, `closed`. Transitions to `cancelled` will fail at the DB layer until the schema constraint is extended.
7. **No real-time updates** — The dashboard refreshes on user action; there is no WebSocket or polling.

---

## Out of Scope (Core Tier)

- User authentication and authorization
- Ticket assignment workflow UI
- Email notifications
- Pagination on ticket list
- File attachments on tickets or comments
- Audit log / transition history table
- Production deployment configuration
