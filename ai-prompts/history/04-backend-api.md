# Prompt History — Backend API Layer

**Cursor rules:** `@database-patterns.mdc`, `@api-validation.mdc`

---

## Prompt 1 — Models, controllers, and routes

### Prompt

> Complete backend functionality. Generate:
> 1. `src/models/ticket.model.js` — parameterized queries: create, list (keyword + status filter), find by ID, update status, add comments
> 2. `src/controllers/ticket.controller.js` — handlers with Zod state-machine check before DB write on status updates
> 3. `src/routes/ticket.routes.js` — `POST /`, `GET /`, `PATCH /:id/status`, `POST /:id/comments`
> 4. Update `src/app.js` to mount at `app.use('/api/tickets', ticketRoutes)`

### AI response summary

- Implemented model layer with `pool.query` and transactional `addComment()` using `pool.connect()` / `client.release()`
- Controller validates transitions via `createUpdateTicketStatusSchema(ticket.status).parse(req.body)` before `UPDATE`
- Routes wired with `validate()` middleware and query/params/body schemas
- Re-added create/list/comment Zod schemas to `ticket.validation.js`
- Mounted routes in `app.js`

### Accepted

- Model/query structure and parameterized SQL
- Controller-level state-machine enforcement (human-preferred over route middleware chain)
- Route definitions matching integration test contract
- Transactional comment insert with `FOR UPDATE` ticket check
- `listTicketsQuerySchema` for `keyword` and `status` query params

### Changed

- **Mount path** — prompt specified `app.use('/api/tickets', ticketRoutes)`; accepted as written (differs from earlier placeholder `/api` router-only setup)
- **Validation placement** — kept in controller rather than a multi-step route middleware that loads the ticket twice (simpler, matches test expectations)

### Rejected

- **`ticket.service.js` layer** — AI's test-phase temp code used a service layer; final implementation uses `models/` directly per project conventions
- **Route middleware that pre-loads ticket for status validation** — rejected in favor of single controller flow for clarity
