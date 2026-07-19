# Prompt History — Database Setup

**Template used:** [`templates/design.md`](../templates/design.md)  
**Cursor rules:** `@database-patterns.mdc`, `@spec.md`

---

## Prompt 1 — Initialize PostgreSQL tier

### Prompt

```
@design.md (lines 3–9)
```

Effectively:

> @database-patterns.mdc @spec.md — Initialize the PostgreSQL database tier. Generate `database/schema.sql`, `database/seed.sql`, and `src/config/db.js`. Use serial IDs, foreign keys, and idempotent SQL.

### AI response summary

- Created `database/schema.sql` with `users`, `tickets`, and `comments` tables, CHECK constraints, indexes, and `CREATE IF NOT EXISTS` patterns
- Created `database/seed.sql` with 5 users, 3 tickets, 3 comments using hardcoded IDs and `ON CONFLICT DO NOTHING`
- Created `src/config/db.js` exporting a `pg.Pool` from `PG*` environment variables
- Validated SQL idempotency against a temporary test database

### Accepted

- Table structure and column definitions
- Foreign key `ON DELETE` behavior (`SET NULL`, `CASCADE`, `RESTRICT`)
- Serial ID strategy and index choices
- Idempotent `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` pattern
- Pool export pattern in `db.js`

### Changed

- None at this stage (changes came later during debugging — see [`06-debugging.md`](06-debugging.md))

### Rejected

- Nothing rejected in the initial pass; seed approach was later rewritten when collisions surfaced during test runs
