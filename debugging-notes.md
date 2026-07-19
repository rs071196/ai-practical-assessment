# Debugging Notes

## Support Ticket Management System — Issue Log & Resolutions

**Last Updated:** July 20, 2026

---

## Issue 1: Database Connection Failure

### Symptom

```
error: database "rajsharma" does not exist
```

Occurred when running `npm test` or starting the server without a configured `.env` file.

### Diagnosis

- `src/config/db.js` had no default for `PGDATABASE`
- When unset, the `pg` driver defaults to the OS username as the database name
- `pool.options` showed `database: undefined` before defaults were added

### Fix

```javascript
// src/config/db.js
database: process.env.PGDATABASE || 'support_ticket_management_system',
host: process.env.PGHOST || 'localhost',
```

Created `.env`:

```env
PGHOST=localhost
PGPORT=5432
PGUSER=rajsharma
PGDATABASE=support_ticket_management_system
PGPASSWORD=
```

Created the database:

```bash
createdb support_ticket_management_system
```

### Verification

```bash
npm test   # 5/5 passing
```

---

## Issue 2: Seed Script Not Populating Data

### Symptom

`npm run db:seed` appeared to succeed but tickets and comments tables remained empty (0 rows).

### Diagnosis

- `database/seed.sql` used hardcoded user IDs `1`–`5`
- Integration tests (`tests/ticket-status.test.js`) create users at IDs `1` and `2` with different emails
- `INSERT ... ON CONFLICT (email) DO NOTHING` does not handle primary key ID conflicts
- The entire `BEGIN`/`COMMIT` transaction rolled back on the first PK violation

### Fix

Rewrote `database/seed.sql` to:

1. Upsert users by **email** (`ON CONFLICT (email) DO UPDATE`)
2. Reference users by email subqueries in ticket/comment inserts
3. Guard inserts with `WHERE NOT EXISTS` for idempotency

Added `scripts/db.js` and npm scripts:

```bash
npm run db:schema
npm run db:seed
npm run db:setup
```

### Verification

```bash
npm run db:seed
psql -d support_ticket_management_system -c "SELECT COUNT(*) FROM tickets;"
# Expected: 3
```

---

## Issue 3: Tailwind CSS Not Loading (Unstyled UI)

### Symptom

React dashboard rendered with no styling — plain HTML with no colors, spacing, or layout.

### Diagnosis

1. Inspected dev server CSS output via `curl http://localhost:5173/src/index.css`
2. Theme and base layers loaded, but **no utility classes** (`.bg-slate-100`, `.rounded-2xl`, etc.)
3. Root causes:
   - `vite.config.js` passed invalid v3-style `content: [...]` to `@tailwindcss/vite` (v4 plugin ignores this)
   - `@source` glob in `index.css` did not scan JSX component files
   - Initial setup used deprecated PostCSS config instead of the Vite plugin

### Fix

**`frontend/vite.config.js`:**

```javascript
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**`frontend/src/index.css`:**

```css
@import "tailwindcss";
@source "../index.html";
@source "./**/*.{js,jsx}";
```

Removed `postcss.config.js`. Installed `@tailwindcss/vite` as a direct dependency.

### Verification

```bash
curl -s http://localhost:5173/src/index.css | grep -o 'bg-slate-100'
# Expected: bg-slate-100

rm -rf node_modules/.vite && npm run dev
# Hard refresh browser (Cmd+Shift+R)
```

---

## Issue 4: Integration Tests Returning 404

### Symptom

All 5 Jest tests failed with `404` before backend routes were implemented.

### Diagnosis

Tests were written TDD-style before `src/routes/ticket.routes.js` existed. Expected behavior during the test-first phase.

### Fix

Implemented full backend stack:

- `src/models/ticket.model.js`
- `src/controllers/ticket.controller.js`
- `src/routes/ticket.routes.js`
- Mounted routes in `src/app.js` at `/api/tickets`

### Verification

```bash
npm test
# Test Suites: 1 passed, 1 total
# Tests:       5 passed, 5 total
```

---

## Issue 5: Vite Build Failure on Node 16

### Symptom

```
TypeError: crypto$2.getRandomValues is not a function
```

When running `npm run build` in `frontend/`.

### Diagnosis

- Local Node.js version: `v16.20.2`
- Vite 5 requires Node 18+

### Workaround

- Dev server (`npm run dev`) works on Node 16
- Production build requires Node 18+ upgrade
- Documented in `README.md` prerequisites

---

## Issue 6: `cancelled` Status Schema Mismatch

### Symptom

Not yet a runtime failure in tests, but identified during code review.

### Diagnosis

- Zod validation in `ticket.validation.js` allows transitions to `cancelled`
- PostgreSQL `CHECK` constraint only allows: `open`, `in_progress`, `resolved`, `closed`
- A valid Zod transition to `cancelled` would pass API validation but fail at DB with `500`

### Status

**Open — documented as known gap.** Recommended fix:

```sql
ALTER TABLE tickets DROP CONSTRAINT tickets_status_check;
ALTER TABLE tickets ADD CONSTRAINT tickets_status_check
  CHECK (status IN ('open', 'in_progress', 'resolved', 'closed', 'cancelled'));
```

---

## Debugging Commands Reference

```bash
# Check DB connection
node -e "require('dotenv').config(); const p=require('./src/config/db'); p.query('SELECT current_database()').then(r=>{console.log(r.rows);p.end()})"

# Check table counts
psql -d support_ticket_management_system -c "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM tickets; SELECT COUNT(*) FROM comments;"

# Verify Tailwind utilities in dev CSS
curl -s http://localhost:5173/src/index.css | grep -c 'bg-slate-100'

# Test API manually
curl http://localhost:5000/api/tickets
curl -X PATCH http://localhost:5000/api/tickets/1/status -H "Content-Type: application/json" -d '{"status":"closed"}'

# Run integration tests
npm test
```
