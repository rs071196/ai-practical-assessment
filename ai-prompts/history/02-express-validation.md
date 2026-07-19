# Prompt History — Express Shell & Validation

**Template used:** [`templates/implementation.md`](../templates/implementation.md)  
**Cursor rules:** `@error-handling.mdc`, `@api-validation.mdc`, `@spec.md`

---

## Prompt 1 — Express app framework and Zod validation layer

### Prompt

> Initialize the Express application framework and validation layer. Generate:
> 1. `src/app.js` — Express, `express.json()`, `cors()`, `/api` router placeholder, global error handler returning `{ error: err.message || "Internal Server Error" }`
> 2. `src/middleware/validate.js` — generic Zod validation middleware for `req.body` / `req.params`
> 3. `src/validations/ticket.validation.js` — state machine: Open → In Progress/Cancelled, In Progress → Resolved/Cancelled, Resolved → Closed
> 4. `src/server.js` — start on `PORT` (default 5000)

### AI response summary

- Generated all four files with a `createUpdateTicketStatusSchema(currentStatus)` factory for controller-time validation
- Added `superRefine` with descriptive transition error messages
- Included `cancelled` in Zod enum (ahead of DB CHECK constraint)
- Added `dotenv` loading in `server.js`
- Ran inline Node scripts to verify schema parse behavior

### Accepted

- Generic `validate()` middleware supporting single schema or `{ body, params, query }` map
- State machine map and `isValidStatusTransition()` helper
- Global error handler shape matching project rules
- `createUpdateTicketStatusSchema()` factory pattern for DB-aware validation

### Changed

- None — files were used as generated

### Rejected

- **Route-level status validation middleware** — AI noted it could wire validation in routes immediately, but that was deferred to the backend API phase so tests could drive the contract first
- **Adding `cancelled` to DB schema immediately** — AI flagged the Zod/DB mismatch; left as a known gap rather than altering schema mid-phase without a migration plan
