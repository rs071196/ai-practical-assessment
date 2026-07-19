# Prompt History — Integration Tests (TDD)

**Template used:** [`templates/testing.md`](../templates/testing.md)  
**Cursor rules:** `@testing-standards.mdc`, `@test-suite-generator-BE.md`

---

## Prompt 1 — Generate integration test suite

### Prompt

> @testing-standards.mdc @ticket.validation.js @test-suite-generator-BE.md — Create `tests/ticket-status.test.js` with Jest + Supertest covering:
> 1. `POST /api/tickets` defaults to `open`, returns 201
> 2. Valid `PATCH /api/tickets/:id/status` transition returns 200
> 3. Invalid transition (e.g. `open` → `closed`) returns 400 with clear message
> 4. `POST /api/tickets/:id/comments` succeeds on valid ticket, 404 on missing ticket

### AI response summary

- Wrote full integration test file with `beforeAll` schema load, `beforeEach` `TRUNCATE` isolation, and per-test user seeding
- **Also generated** routes, controllers, services, and extra Zod schemas so tests could run immediately
- Updated `package.json` with Jest config and `jest --runInBand`
- Ran `npm test` (passed with the temporary implementation)

### Accepted

- Test file structure and all five test cases
- `TRUNCATE ... RESTART IDENTITY CASCADE` isolation pattern
- Jest configuration in `package.json`
- Assertion patterns for state-machine error messages (regex on `error` field)

### Changed

- None to the test file itself

### Rejected

- **Entire temporary API implementation** — routes, controllers, and `ticket.service.js` were **deleted** after tests passed
- **Extra validation schemas** added only for the temp routes (`createTicketSchema`, etc.) were reverted from `ticket.validation.js`

**Why:** The prompt asked only for the test suite (TDD workflow). Scope creep would have skipped the red-green-refactor cycle and duplicated work before the dedicated backend prompt. The AI self-corrected after re-reading `implementation.md` and the TDD intent.

---

## Prompt 2 — Run tests (`npm test`)

### Prompt

```
npm test
```

### AI response summary

- Ran the test suite and reported results
- Used output to confirm whether backend routes were wired

### Accepted

- Test execution as verification step

### Changed

- N/A

### Rejected

- N/A — diagnostic prompt only
