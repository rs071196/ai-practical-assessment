# Code Review Notes

## Support Ticket Management System — Systematic Review Summary

**Reviewer:** Raja Sharma (with AI-assisted review via Cursor)  
**Date:** July 20, 2026

---

## 1. Review Methodology

Code was reviewed systematically across four passes:

| Pass | Focus | Tools |
|------|-------|-------|
| **Architecture** | Layer separation, file organization, naming conventions | Manual inspection of `src/`, `frontend/src/` |
| **Security** | SQL injection, error exposure, input validation | Grep for raw SQL, review `ticket.model.js`, `validate.js` |
| **Correctness** | State-machine logic, API contract alignment, test coverage | Jest suite, manual curl tests |
| **Configuration** | Environment, build tooling, dependency versions | `package.json`, `vite.config.js`, `.env`, terminal debugging |

Each pass produced actionable findings that were resolved before moving to the next layer.

---

## 2. Findings & Resolutions

### 2.1 Database Connection Defaults

**Finding:** `src/config/db.js` initially omitted default values for `host` and `database`. When `PGDATABASE` was unset, the `pg` driver fell back to the OS username (`rajsharma`) as the database name, causing `database "rajsharma" does not exist` errors.

**Resolution:**
- Added fallback defaults: `host: 'localhost'`, `database: 'support_ticket_management_system'`
- Created `.env` file with explicit `PG*` variables
- Documented `createdb` step in `README.md`

**Files changed:** `src/config/db.js`, `.env`

---

### 2.2 Seed Script ID Collisions

**Finding:** `database/seed.sql` used hardcoded user IDs (`1`–`5`) with `ON CONFLICT (email) DO NOTHING`. Integration tests create users at IDs `1` and `2`, causing primary key conflicts. The entire seed transaction rolled back silently, leaving 0 tickets and 0 comments.

**Resolution:**
- Rewrote seed to use email-based upsert (`ON CONFLICT (email) DO UPDATE`)
- Tickets and comments reference users via email subqueries instead of hardcoded IDs
- Added `WHERE NOT EXISTS` guards for idempotent re-runs

**Files changed:** `database/seed.sql`, `scripts/db.js`

---

### 2.3 Tailwind CSS v4 — Utility Classes Not Generating

**Finding:** Tailwind utility classes (e.g., `bg-slate-100`, `rounded-2xl`) were not appearing in the compiled CSS. The dashboard rendered as unstyled HTML.

**Root causes identified:**
1. `vite.config.js` used a v3-style `content: [...]` option on `@tailwindcss/vite`, which the v4 plugin does not support
2. `@source` directive in `index.css` had an incorrect glob path that failed to scan JSX component files
3. An earlier attempt used PostCSS (`postcss.config.js` with `tailwindcss: {}`), which is deprecated in Tailwind v4

**Resolution:**
- Removed invalid `content` option from `tailwindcss()` plugin call
- Fixed `@source` paths:
  ```css
  @import "tailwindcss";
  @source "../index.html";
  @source "./**/*.{js,jsx}";
  ```
- Installed `@tailwindcss/vite` as a direct dependency (not PostCSS)
- Removed unused `postcss.config.js`

**Verification:** `curl localhost:5173/src/index.css` confirmed utility classes (`.bg-slate-100`, `.min-h-screen`, etc.) are now generated.

**Files changed:** `frontend/vite.config.js`, `frontend/src/index.css`, `frontend/package.json`

---

### 2.4 Error Handler Placement

**Finding:** Verified that the global error handler in `src/app.js` is registered **after** route mounting. Express requires error-handling middleware to be the last `app.use()` call.

**Status:** Correct — no change needed.

---

### 2.5 State-Machine Validation Location

**Finding:** During implementation, validation was briefly duplicated in both the route middleware and the controller. The route-level dynamic schema factory (`createUpdateTicketStatusSchema(req.ticket.status)`) was removed in favor of controller-level validation, which has access to the database-loaded current status.

**Resolution:** Single validation point in `ticket.controller.js` using `createUpdateTicketStatusSchema(ticket.status).parse(req.body)`.

**Files changed:** `src/controllers/ticket.controller.js`, `src/routes/ticket.routes.js`

---

### 2.6 `cancelled` Status — Schema vs. Validation Mismatch

**Finding:** Zod validation allows transitions to `cancelled`, but the PostgreSQL `CHECK` constraint on `tickets.status` only permits `open`, `in_progress`, `resolved`, `closed`. A valid Zod transition to `cancelled` would pass API validation but fail at the database layer with an unhandled `500` error.

**Status:** Documented as known gap. Recommended fix: add `cancelled` to the schema `CHECK` constraint.

---

### 2.7 Frontend API Error Handling

**Finding:** Initial `api.js` threw plain `Error` objects without status codes. The UI could not distinguish `400` state-machine errors from `500` server errors.

**Resolution:**
- Introduced `ApiError` class with `status`, `message`, and `body` properties
- `ErrorToast` component renders bright red banner specifically for `400` responses
- `App.jsx` `showError()` callback captures full error response object

**Files changed:** `frontend/src/services/api.js`, `frontend/src/components/ErrorToast.jsx`, `frontend/src/App.jsx`

---

### 2.8 Unused Files

**Finding:** `frontend/src/App.css` (Vite boilerplate) and `frontend/src/components/TicketDashboard.jsx` (replaced by split components) were orphaned.

**Resolution:** `TicketDashboard.jsx` deleted. `App.css` not imported — harmless but could be removed in cleanup.

---

## 3. Version Discrepancy Log

| Component | Expected (Rules) | Actual | Resolution |
|-----------|-----------------|--------|------------|
| Tailwind CSS | v4 with utility classes | v4.3.3 installed but utilities not generating | Switched to `@tailwindcss/vite` plugin, fixed `@source` |
| PostCSS config | Not needed with v4 Vite plugin | `postcss.config.js` existed from initial setup | Removed; Vite plugin handles compilation |
| Express | Express 5 | `^5.2.1` in package.json | No issues found |
| Zod | v4 | `^4.4.3` — uses `.issues` not `.errors` | Validated in `validate.js` middleware |
| Node.js | 18+ recommended | v16.20.2 on dev machine | Vite build fails with crypto error; dev server works |
| `package.json` proxy | CRA-style `"proxy"` field | Added but Vite ignores it | Vite proxy in `vite.config.js` is the active config |

---

## 4. Code Quality Checklist

| Check | Status |
|-------|--------|
| No raw SQL in controllers | Pass |
| All queries parameterized (`$1`, `$2`) | Pass |
| No hardcoded credentials in source | Pass |
| Error handler does not expose stack traces | Pass |
| Zod validates all inbound request data | Pass |
| State machine enforced before DB write | Pass |
| Frontend separates API calls from UI components | Pass |
| Integration tests pass (5/5) | Pass |
| Seed and schema scripts are idempotent | Pass |
| `.env` not committed (contains local config) | Pass |

---

## 5. Recommendations for Future Iterations

1. Add `cancelled` to the database `CHECK` constraint to match Zod validation
2. Upgrade Node.js to v20+ for Vite production builds
3. Extract `ALLOWED_STATUS_TRANSITIONS` to a shared package to avoid frontend/backend duplication
4. Add authentication middleware before expanding to multi-user production use
5. Remove unused `frontend/src/App.css`
6. Add integration tests for keyword search and status filter query params
