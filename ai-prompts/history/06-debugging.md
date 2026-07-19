# Prompt History — Debugging & Polish

**Template used:** [`templates/context-aware-bug-hunter.md`](../templates/context-aware-bug-hunter.md) (for ad-hoc debug sessions)

---

## Prompt 1 — Fix DB error

### Prompt

```
fix this DB error
```

(Context: terminal showed `database "rajsharma" does not exist` when running tests.)

### AI response summary

- Diagnosed `pg` defaulting to OS username when `PGDATABASE` is unset
- Added defaults in `src/config/db.js` (`host: localhost`, `database: support_ticket_management_system`)
- Created `.env` with local PostgreSQL settings
- Ran `createdb support_ticket_management_system`

### Accepted

- Pool defaults in `db.js`
- `.env` file for local development (gitignored)

### Changed

- None beyond the defaults

### Rejected

- **Relying on implicit `pg` defaults** — rejected permanently; explicit config required for reproducible setup

**Why:** Silent fallback to username-as-database caused confusing 403/connection errors across test and dev workflows.

---

## Prompt 2 — CSS not loading

### Prompt

```
css is not loading
```

### AI response summary

- Identified Tailwind v4 misconfiguration: invalid v3-style `content` option in `vite.config.js`
- Fixed `@source` paths in `frontend/src/index.css` so JSX files are scanned
- Simplified `vite.config.js` to `plugins: [react(), tailwindcss()]`
- Verified utility classes appear in dev server CSS output

### Accepted

- `@import "tailwindcss"` + `@source` directives in `index.css`
- Stripped unsupported `content` config from Vite plugin

### Changed

- Added body/`#root` base styles in `index.css` during fix

### Rejected

- **Downgrading to Tailwind v3 + PostCSS** — rejected; v4 with `@tailwindcss/vite` is the project standard
- **Keeping v3 `content` array in vite.config** — rejected; plugin ignores it and it masked the real issue

---

## Prompt 3 — Seeding not working

### Prompt

```
Seeding not working
```

### AI response summary

- Diagnosed hardcoded user IDs `1`–`5` in `seed.sql` conflicting with test-created users at IDs 1–2
- `ON CONFLICT (email) DO NOTHING` did not prevent PK collisions; entire transaction rolled back
- Rewrote seed to email-based upsert and subquery references
- Added `scripts/db.js` and npm scripts (`db:schema`, `db:seed`, `db:setup`)

### Accepted

- Email-based `ON CONFLICT (email) DO UPDATE` for users
- Ticket/comment inserts referencing users by email subqueries
- `WHERE NOT EXISTS` guards for idempotent ticket/comment seeding
- `database/scripts/db.js` CLI wrapper

### Changed

- Removed hardcoded serial IDs from seed inserts

### Rejected

- **`TRUNCATE` + full reseed approach** — rejected; would wipe dev data and fight test isolation
- **Separate seed database** — rejected as unnecessary complexity for local dev

**Why:** Email-based upsert is idempotent, safe alongside tests, and survives repeated `npm run db:seed` runs.
