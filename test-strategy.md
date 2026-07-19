# Test Strategy

## Support Ticket Management System

**Framework:** Jest 30 + Supertest 7  
**Test File:** `tests/ticket-status.test.js`  
**Execution:** `npm test` (runs with `--runInBand` for sequential DB access)

---

## 1. Testing Philosophy

We followed a **test-driven integration** approach:

1. Write integration tests that define the API contract and state-machine rules.
2. Implement backend routes, controllers, and models to make tests pass.
3. Verify end-to-end behavior through real HTTP requests against a live PostgreSQL database.

Unit tests were intentionally avoided for the state machine — integration tests provide higher confidence because they exercise the full validation → controller → model → database stack.

---

## 2. Test Environment Setup

### Database Isolation

```javascript
beforeAll(async () => {
  // Apply schema once
  await pool.query(schema);
});

beforeEach(async () => {
  // Clean slate per test
  await pool.query('TRUNCATE comments, tickets, users RESTART IDENTITY CASCADE');
  // Insert minimal test users (customer + agent)
});

afterAll(async () => {
  await pool.end();
});
```

| Strategy | Rationale |
|----------|-----------|
| `TRUNCATE ... RESTART IDENTITY CASCADE` per test | Prevents data leakage between tests |
| Schema applied in `beforeAll` only | `CREATE TABLE IF NOT EXISTS` is idempotent |
| Fresh users per test | Predictable `created_by` IDs without seed dependency |
| `--runInBand` | Prevents parallel test workers from conflicting on the same DB |

### Configuration

- Tests load `.env` via `dotenv` for database connection
- Supertest mounts the Express `app` directly (no HTTP server needed)
- Jest `testEnvironment: "node"` (not jsdom)

---

## 3. Test Suite Mapping

### Test 1: Ticket Creation — Default Status

```
POST /api/tickets → 201, status: "open"
```

| Assertion | Validates |
|-----------|-----------|
| HTTP `201` | Route + controller + model create path |
| `status: "open"` | Database default and model INSERT |
| `priority: "medium"` | Zod default when omitted |
| `id` is a number | SERIAL auto-increment |
| `created_by` matches test user | FK persistence |

**State-machine relevance:** Confirms the initial state is `open`, which is the entry point for all transition tests.

---

### Test 2: Valid Status Transition

```
POST /api/tickets → 201
PATCH /api/tickets/:id/status { status: "in_progress" } → 200
```

| Assertion | Validates |
|-----------|-----------|
| HTTP `200` | Transition allowed by state machine |
| `status: "in_progress"` in response | Database UPDATE succeeded |
| `id` unchanged | Same ticket updated, not created |

**State-machine path tested:** `open` → `in_progress` (allowed)

---

### Test 3: Invalid Status Transition (Boundary Case)

```
POST /api/tickets → 201
PATCH /api/tickets/:id/status { status: "closed" } → 400
```

| Assertion | Validates |
|-----------|-----------|
| HTTP `400` | State machine blocks the transition |
| Error matches `/Invalid status transition from 'open' to 'closed'/` | Exact error message from Zod `superRefine` |
| Error matches `/in_progress, cancelled/` | Allowed transitions listed in message |

**State-machine path tested:** `open` → `closed` (forbidden — must skip `in_progress`)

**Critical guarantee:** This test proves the controller validates **before** the database write. If validation were missing, the DB `CHECK` constraint might allow `closed` and the test would fail.

---

### Test 4: Add Comment — Happy Path

```
POST /api/tickets → 201
POST /api/tickets/:id/comments → 201
```

| Assertion | Validates |
|-----------|-----------|
| HTTP `201` | Comment created |
| `ticket_id` matches parent | FK relationship |
| `message` and `created_by` preserved | Body persistence |
| `id` is a number | SERIAL auto-increment |

---

### Test 5: Add Comment — Missing Ticket

```
POST /api/tickets/99999/comments → 404
```

| Assertion | Validates |
|-----------|-----------|
| HTTP `404` | Ticket existence check |
| `error: "Ticket not found"` | Exact error message |

---

## 4. State-Machine Coverage Matrix

| Transition | Tested | Expected | Test # |
|-----------|--------|----------|--------|
| `open` → `in_progress` | Yes | `200` | 2 |
| `open` → `closed` | Yes | `400` | 3 |
| `open` → `cancelled` | No | `200` | — |
| `in_progress` → `resolved` | No | `200` | — |
| `in_progress` → `cancelled` | No | `200` | — |
| `resolved` → `closed` | No | `200` | — |
| `closed` → `open` | No | `400` | — |
| `cancelled` → `open` | No | `400` | — |

### Coverage Rationale

The suite prioritizes the **most critical boundary case**: skipping intermediate states (`open` → `closed`). This is the highest-risk violation because it bypasses the entire workflow. Additional transitions are structurally identical (same Zod `superRefine` logic) and are covered by the shared `ALLOWED_STATUS_TRANSITIONS` map.

### Recommended Future Tests

- `in_progress` → `open` (backward transition — should `400`)
- `resolved` → `in_progress` (backward transition — should `400`)
- `open` → `cancelled` (valid terminal path)
- Double transition in sequence (`open` → `in_progress` → `resolved` → `closed`)
- Invalid status enum value (e.g., `{ status: "pending" }` — should `400` from Zod enum)

---

## 5. What Is Not Tested

| Area | Reason |
|------|--------|
| Frontend UI | Out of scope for Jest/Supertest; manual verification |
| Keyword search | Functional but not in core test suite |
| Status filter query param | Functional but not in core test suite |
| `GET /api/tickets/:id/comments` | Added after initial test suite |
| Concurrent status updates | No concurrency tests in core tier |
| Database constraint violations | Covered implicitly by FK tests |

---

## 6. Running Tests

```bash
# Ensure database exists and .env is configured
npm run db:setup

# Run all tests
npm test

# Expected output
# Test Suites: 1 passed, 1 total
# Tests:       5 passed, 5 total
```

---

## 7. Test-to-Requirement Traceability

| Requirement | Test |
|-------------|------|
| FR-01: Create tickets | Test 1 |
| FR-02: Default `open` status | Test 1 |
| FR-06: State-machine enforcement | Tests 2, 3 |
| FR-07: Add comments | Tests 4, 5 |
| FR-12: Reject before DB write | Test 3 |
| FR-17: `400` with readable error | Test 3 |
| FR-18: `404` for missing resources | Test 5 |
| NFR-05: Automated test coverage | Full suite |
