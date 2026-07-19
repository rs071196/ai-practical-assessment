# Design Notes

## Support Ticket Management System — Architecture & Design Decisions

---

## 1. Architectural Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Dashboard                          │
│  App.jsx → CreateTicketForm / TicketsList / TicketDetailView     │
│           ↓ services/api.js (fetch)                             │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP (proxied /api → :5000)
┌──────────────────────────▼──────────────────────────────────────┐
│                      Express API Layer                           │
│  routes/ticket.routes.js                                         │
│    → middleware/validate.js (Zod)                              │
│    → controllers/ticket.controller.js (state-machine guard)      │
│    → models/ticket.model.js (parameterized SQL)                  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ pg.Pool
┌──────────────────────────▼──────────────────────────────────────┐
│                      PostgreSQL                                  │
│  users ← tickets ← comments                                      │
└─────────────────────────────────────────────────────────────────┘
```

### Layer Responsibilities

| Layer | Directory | Responsibility |
|-------|-----------|----------------|
| **Presentation** | `frontend/src/components/` | Render UI, handle user events, display loading/error states |
| **API Client** | `frontend/src/services/api.js` | HTTP calls, error parsing, `ApiError` construction |
| **Routing** | `src/routes/` | Map HTTP methods/paths to controllers; attach validation middleware |
| **Validation** | `src/validations/` + `src/middleware/validate.js` | Zod schema definitions and request parsing |
| **Business Logic** | `src/controllers/` | Orchestrate validation, state-machine checks, and model calls |
| **Data Access** | `src/models/` | Parameterized SQL queries; no business rules |
| **Infrastructure** | `src/config/db.js` | Connection pool lifecycle |

### Key Design Principle

**Validation and state-machine enforcement happen in the controller layer, after route-level Zod parsing but before any `UPDATE` SQL.** This ensures illegal transitions never reach the database, even if the frontend sends an unexpected payload.

---

## 2. State-Machine Transition Guard Logic

### Transition Map

Defined in `src/validations/ticket.validation.js`:

```javascript
const ALLOWED_STATUS_TRANSITIONS = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
};
```

Terminal states (`closed`, `cancelled`) have no entries in the map.

### Guard Execution Flow

```
PATCH /api/tickets/:id/status  { status: "closed" }
        │
        ▼
┌─ Route: validate ticketIdParamsSchema on req.params
│
▼
┌─ Controller: findTicketById(id)
│   └─ 404 if not found
│
▼
┌─ Controller: createUpdateTicketStatusSchema(ticket.status).parse(req.body)
│   │
│   ├─ Zod validates status enum
│   └─ superRefine checks ALLOWED_STATUS_TRANSITIONS[current][next]
│       │
│       ├─ PASS → proceed to model.updateTicketStatus()
│       └─ FAIL → ZodError → 400 { error: "Invalid status transition..." }
│
▼
┌─ Model: UPDATE tickets SET status = $1 WHERE id = $2
│
▼
   200 { updated ticket JSON }
```

### Why a Factory Schema?

`createUpdateTicketStatusSchema(currentStatus)` is a **factory function** that closes over the ticket's current status at request time. This is necessary because:

1. The current status lives in the database, not in the request body.
2. A static schema cannot know the starting state without first loading the ticket.
3. The factory pattern keeps the transition map in one place and reuses it in both the controller and tests.

### Frontend Mirror

`frontend/src/utils/ticketStatus.js` duplicates the same `ALLOWED_STATUS_TRANSITIONS` map to:

- Limit the status dropdown to valid next states only.
- Provide UX guidance before the API call.

The backend remains the **authoritative** enforcer; the frontend guard is a convenience layer.

---

## 3. Validation Strategies

### Three-Tier Validation

| Tier | Where | What | Example |
|------|-------|------|---------|
| **Route** | `validate()` middleware on routes | Params, body shape, query filters | `ticketIdParamsSchema`, `createTicketSchema` |
| **Business** | Controller before DB write | State-machine transition rules | `createUpdateTicketStatusSchema(currentStatus)` |
| **Database** | PostgreSQL constraints | Data integrity, FK enforcement | `CHECK (status IN (...))`, `REFERENCES users(id)` |

### Zod Middleware Pattern

`src/middleware/validate.js` accepts either:

```javascript
// Single schema + property
validate(createTicketSchema, 'body')

// Map of sources
validate({ params: ticketIdParamsSchema, body: createCommentSchema })
```

On `ZodError`, it creates a new `Error` with `statusCode = 400` and forwards to the global error handler.

### Error Response Contract

All API errors follow a flat shape:

```json
{ "error": "Human-readable message" }
```

The global handler in `src/app.js`:

```javascript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ error: err.message || 'Internal Server Error' });
});
```

No stack traces are exposed to clients.

### Frontend Error Handling

`frontend/src/services/api.js` throws `ApiError` with `status`, `message`, and `body` properties. `App.jsx` catches these and renders `ErrorToast` — a fixed-position red banner for `400` responses, especially state-machine violations.

---

## 4. Database Design Decisions

### Idempotent Migrations

Both `schema.sql` and `seed.sql` use safe re-run patterns:

- `CREATE TABLE IF NOT EXISTS`
- `ON CONFLICT (email) DO UPDATE` for users
- `WHERE NOT EXISTS (...)` guards for tickets and comments

### Transaction for Comments

`addComment()` in `ticket.model.js` uses `BEGIN` / `COMMIT` with `SELECT ... FOR UPDATE` to verify the ticket exists before inserting the comment. This prevents orphan comments in concurrent scenarios.

### Seed Strategy Evolution

**Initial approach:** Hardcoded user IDs (`1`–`5`) with `ON CONFLICT (email) DO NOTHING`.  
**Problem:** Integration tests create users with IDs `1` and `2`, causing primary key conflicts.  
**Resolution:** Email-based upsert with subquery references — no hardcoded IDs.

---

## 5. Frontend Architecture Decisions

### Component Decomposition

| Component | Responsibility |
|-----------|---------------|
| `CreateTicketForm` | Local form state, submit handler |
| `TicketsList` | Search/filter UI, ticket cards with status badges |
| `TicketDetailView` | Side drawer: metadata, status selector, comments timeline |
| `ErrorToast` | Fixed-position alert for API errors |
| `App.jsx` | State orchestration, API calls, loading flags |

### API Proxy

Vite dev server proxies `/api` to `http://localhost:5000`, eliminating CORS configuration during local development. Production would require either a reverse proxy or explicit CORS headers.

### Tailwind CSS v4

Styling uses the `@tailwindcss/vite` plugin (not PostCSS). Source scanning is configured via `@source` directives in `index.css`:

```css
@import "tailwindcss";
@source "../index.html";
@source "./**/*.{js,jsx}";
```

Status badge colors follow project rules: Open (blue), In Progress (purple), Resolved (green), Closed/Cancelled (gray).

---

## 6. Known Design Trade-offs

| Decision | Trade-off |
|----------|-----------|
| No authentication | Simpler core tier; hardcoded user IDs in frontend |
| State machine in Zod, not DB trigger | Easier to test and modify; DB constraint doesn't include `cancelled` yet |
| Frontend duplicates transition map | Better UX but requires sync with backend if rules change |
| No pagination | Simpler list endpoint; won't scale to thousands of tickets |
| `PATCH` not `PUT` for status | Semantically correct for partial update; only `status` field changes |
