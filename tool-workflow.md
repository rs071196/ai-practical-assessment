# Tool Workflow

## Cursor IDE — End-to-End Development Workflow

**Project:** Support Ticket Management System  
**Primary Tool:** Cursor IDE (Agent + Composer)  
**Candidate:** Raja Sharma  
**Period:** July 19–20, 2026

---

## 1. Tooling Overview

| Tool | Purpose |
|------|---------|
| **Cursor IDE** | AI-assisted code generation, debugging, and documentation |
| **Cursor Rules** (`.cursor/rules/*.mdc`) | Persistent project constraints injected into every prompt |
| **Prompt Templates** (`ai-prompts/templates/`) | Staged build-order prompts for each project phase |
| **PostgreSQL** | Local database for development and integration tests |
| **Jest + Supertest** | API integration test runner |
| **Vite** | Frontend dev server with API proxy |
| **Terminal** | Manual verification (`npm test`, `curl`, `psql`, `createdb`) |

---

## 2. Project Setup in Cursor

### Initial Configuration

1. Clone repository and open in Cursor
2. Install backend dependencies: `npm install`
3. Install frontend dependencies: `cd frontend && npm install`
4. Create `.env` with PostgreSQL connection variables
5. Create database: `createdb support_ticket_management_system`

### Cursor Rules Installed

Rules in `.cursor/rules/` auto-apply based on file globs:

| Rule File | Globs | Enforces |
|-----------|-------|----------|
| `database-patterns.mdc` | `database/**`, `src/models/**` | Pool usage, parameterized SQL, idempotent migrations |
| `api-validation.mdc` | `src/routes/**`, `src/controllers/**` | Zod validation, state-machine checks |
| `error-handling.mdc` | `src/**` | Uniform `{ error }` shape, no stack traces |
| `testing-standards.mdc` | `tests/**` | State-machine test priority, DB isolation |
| `react-component-design.mdc` | `frontend/src/**` | Component/service separation, Tailwind badges |

### Workspace Constraints

`.cursorrules` at project root defines the tech stack and high-level AI guidelines (test-first, step-by-step logic breakdown).

---

## 3. Phased Build Workflow

Each phase used a dedicated prompt template from `ai-prompts/templates/`, referenced with `@` mentions to rules and spec files.

```
Phase 1: Database        →  design.md
Phase 2: Express Shell   →  implementation.md
Phase 3: Integration Tests → testing.md
Phase 4: API Layer       →  custom prompt (models/controllers/routes)
Phase 5: React Frontend  →  custom prompt (dashboard + Tailwind)
Phase 6: Documentation   →  custom prompt (README + lifecycle docs)
Phase 7: Debug & Polish  →  context-aware-bug-hunter.md
```

### Phase 1 — Database (`design.md`)

**Prompt pattern:**
```
@database-patterns.mdc @spec.md
Initialize the PostgreSQL database tier...
```

**Outputs:** `database/schema.sql`, `database/seed.sql`, `src/config/db.js`

**Verification:**
```bash
npm run db:setup
psql -d support_ticket_management_system -c "\dt"
```

---

### Phase 2 — Express Shell (`implementation.md`)

**Prompt pattern:**
```
@error-handling.mdc @api-validation.mdc @spec.md
Initialize the Express application framework and validation layer...
```

**Outputs:** `src/app.js`, `src/middleware/validate.js`, `src/validations/ticket.validation.js`, `src/server.js`

**Verification:**
```bash
node src/server.js
# Server running on port 5000
```

---

### Phase 3 — Integration Tests (`testing.md`)

**Prompt pattern:**
```
@testing-standards.mdc @ticket.validation.js @test-suite-generator-BE.md
Generate tests/ticket-status.test.js...
```

**Outputs:** `tests/ticket-status.test.js`

**Verification:**
```bash
npm test
# Expected: 5 failing tests (TDD — routes not yet implemented)
```

---

### Phase 4 — API Implementation

**Prompt pattern:**
```
@database-patterns.mdc @api-validation.mdc @ticket.validation.js @db.js @app.js
Build models, controllers, and routing paths...
```

**Outputs:** `src/models/ticket.model.js`, `src/controllers/ticket.controller.js`, `src/routes/ticket.routes.js`

**Verification:**
```bash
npm test
# Expected: 5/5 passing
```

---

### Phase 5 — React Frontend

**Prompt pattern:**
```
@react-component-design.mdc @spec.md @frontend/src/App.jsx
Build the React UI dashboard...
```

**Outputs:** `frontend/src/components/*`, `frontend/src/services/api.js`, `frontend/src/utils/ticketStatus.js`, updated `App.jsx`

**Verification:**
```bash
cd frontend && npm run dev
# Open http://localhost:5173 — verify styled dashboard
```

---

### Phase 6 — Documentation

**Prompt pattern:**
```
@spec.md @src/ @database/ @frontend/src/App.jsx
Generate lifecycle documentation files...
```

**Outputs:** `README.md`, `requirements-analysis.md`, `acceptance-criteria.md`, and other lifecycle docs

---

### Phase 7 — Debug & Polish (`context-aware-bug-hunter.md`)

**Prompt pattern:**
```
@debugging-notes.mdc @spec.md
<paste error output + relevant files>
Analyze root cause and propose smallest fix...
```

**Issues resolved in this phase:**

| Issue | Tool Used | Resolution |
|-------|-----------|------------|
| DB connection defaults | Terminal + Cursor agent | Added `.env` and pool defaults |
| Seed not populating | `psql` row counts + Cursor agent | Email-based upsert in `seed.sql` |
| Tailwind CSS not loading | `curl` on dev CSS + Cursor agent | Fixed `@tailwindcss/vite` + `@source` |
| Missing lifecycle files | Cursor agent | Created `debugging-notes.md`, `spec.md`, etc. |

---

## 4. Prompt Conventions

### Standard Prompt Structure

```
@<rule-1>.mdc @<rule-2>.mdc @<context-file>
<One-sentence goal>
Generate or update the following files:
1. path/to/file.js — <what it should do>
2. path/to/file.sql — <what it should do>
<Specific behavioral constraints>
```

### `@` Reference Guide

| Reference | When to Use |
|-----------|-------------|
| `@spec.md` | Any phase — provides entity and state-machine definitions |
| `@database-patterns.mdc` | SQL, models, migrations |
| `@api-validation.mdc` | Routes, controllers, Zod schemas |
| `@error-handling.mdc` | Express middleware, error responses |
| `@testing-standards.mdc` | Jest/Supertest test files |
| `@react-component-design.mdc` | Frontend components and styling |
| `@ticket.validation.js` | When building routes/controllers that use state machine |
| `@App.jsx` | When building frontend features that integrate with dashboard |
| `@debugging-notes.md` | When debugging recurring issues |

### Scope Control

- Use **specific file paths** in prompts to prevent out-of-scope generation
- Say "Create only `tests/ticket-status.test.js`" when doing TDD
- Reject AI changes to unrelated files before accepting

---

## 5. Verification Workflow

Every AI-generated change followed this checklist:

```
1. Read the diff — does it match the prompt scope?
2. Run relevant command:
   - Backend: npm test
   - Database: npm run db:seed
   - Frontend: npm run dev + browser check
   - CSS: curl localhost:5173/src/index.css | grep utility-class
3. Check for secrets in generated files
4. Accept or reject the change
5. Document issues in debugging-notes.md if runtime fails
```

### Key Verification Commands

```bash
# Full backend test suite
npm test

# Database health check
npm run db:setup
psql -d support_ticket_management_system -c "SELECT COUNT(*) FROM tickets;"

# API smoke test
curl http://localhost:5000/api/tickets

# State machine boundary test
curl -X PATCH http://localhost:5000/api/tickets/1/status \
  -H "Content-Type: application/json" -d '{"status":"closed"}'

# Tailwind CSS verification
curl -s http://localhost:5173/src/index.css | grep -c 'bg-slate-100'

# Frontend dev server
cd frontend && npm run dev
```

---

## 6. Directory Map for Tool Context

When prompting Cursor, attach the minimum relevant context:

| Task | Attach These Files |
|------|--------------------|
| Database changes | `@database/schema.sql` `@database/seed.sql` `@src/config/db.js` |
| API routes | `@src/routes/ticket.routes.js` `@src/validations/ticket.validation.js` |
| State machine | `@src/validations/ticket.validation.js` `@tests/ticket-status.test.js` |
| Frontend UI | `@frontend/src/App.jsx` `@frontend/src/services/api.js` |
| CSS issues | `@frontend/vite.config.js` `@frontend/src/index.css` |
| Full context | `@spec.md` `@README.md` |

---

## 7. Workflow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Cursor IDE                            │
│                                                          │
│  .cursor/rules/*.mdc  ──►  Persistent constraints        │
│  ai-prompts/templates/ ──►  Phase prompts                │
│  @file references   ──►  Scoped context                  │
│                                                          │
│         ┌──────────────────────────────────┐            │
│         │         AI Agent / Composer       │            │
│         │  Generate → Human Review → Verify │            │
│         └──────────────┬───────────────────┘            │
└────────────────────────┼────────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
    ┌──────────┐  ┌──────────┐  ┌──────────────┐
    │ npm test │  │ npm run  │  │ Browser /    │
    │          │  │ db:setup │  │ curl verify  │
    └──────────┘  └──────────┘  └──────────────┘
          │              │              │
          └──────────────┼──────────────┘
                         ▼
              Pass → Next Phase
              Fail → context-aware-bug-hunter.md
```

---

## 8. Related Documentation

| File | Focus |
|------|-------|
| `final-ai-usage-summary.md` | AI token-saving strategies and contribution breakdown |
| `debugging-notes.md` | Runtime issues and resolutions |
| `implementation-plan.md` | Task-by-task build checklist |
| `reflection.md` | Post-project learnings and self-assessment |
| `candidate-info.md` | Candidate details and quick start |

---

## 9. Quick Reference — Daily Commands

```bash
# Start development session
npm start                          # Terminal 1: API on :5000
cd frontend && npm run dev         # Terminal 2: UI on :5173

# After schema changes
npm run db:setup

# After code changes
npm test

# Reset Vite cache (CSS issues)
rm -rf frontend/node_modules/.vite && cd frontend && npm run dev
```
