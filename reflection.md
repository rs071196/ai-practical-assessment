# Reflection

## Support Ticket Management System — Post-Implementation Reflection

**Author:** Raja Sharma  
**Date:** July 20, 2026

---

## What Went Well

### Test-Driven API Design

Writing integration tests before implementing routes was the highest-leverage decision in this project. The five tests in `tests/ticket-status.test.js` locked in the API contract early — response shapes, HTTP status codes, and the exact wording of state-machine error messages. When the controllers and models were implemented, there was no ambiguity about what "done" meant.

The most valuable test was the boundary case: `open` → `closed` must return `400`. It forced the validation layer to run **before** the database write, which is the core business rule of this system.

### Layered Architecture Held Up Under Pressure

Separating concerns into routes → validation → controllers → models made debugging straightforward. When seeding failed, the problem was isolated to `database/seed.sql`. When CSS didn't load, the issue was confined to `frontend/vite.config.js`. No single bug required tracing through the entire stack.

The Zod factory pattern (`createUpdateTicketStatusSchema(currentStatus)`) was a clean solution for validating transitions against a database-loaded current state rather than a static request body.

### AI-Assisted Workflow with Human Verification

Using Cursor with `.cursor/rules/` files produced consistent output that matched project conventions. Referencing `@database-patterns.mdc` and `@api-validation.mdc` in prompts eliminated repetitive instructions and kept generated code aligned with requirements.

However, every AI-generated change was verified manually — `npm test`, `npm run db:seed`, browser inspection, and `curl` checks on the CSS output. This caught three issues AI alone would have missed: database default fallbacks, seed ID collisions, and Tailwind v4 source scanning.

---

## What Was Challenging

### Configuration Over Code

The hardest problems were not algorithmic — they were environmental:

1. **Database defaults** — `pg` silently falling back to the OS username as the database name
2. **Seed ID collisions** — hardcoded IDs conflicting with test data, causing silent transaction rollbacks
3. **Tailwind CSS v4** — utility classes not generating due to deprecated PostCSS setup and invalid Vite plugin options

Each required reading runtime output (terminal errors, `curl` on CSS, `psql` row counts) rather than reading source code. This reinforced that "it looks correct in the editor" is not the same as "it works."

### Schema vs. Validation Drift

The Zod state machine allows transitions to `cancelled`, but the PostgreSQL `CHECK` constraint does not include `cancelled` as a valid status value. This gap was caught during code review, not during testing, because no test exercises the `open` → `cancelled` path. Keeping validation rules and database constraints in sync is an ongoing maintenance concern.

### Scope Discipline

AI occasionally generated more than requested — implementing backend routes when only tests were asked for, or adding files beyond the prompt scope. Learning to write precise, scoped prompts ("Create only `tests/ticket-status.test.js`") and rejecting out-of-scope changes was important for maintaining a reviewable codebase.

---

## What I Would Do Differently

1. **Add `cancelled` to the schema `CHECK` constraint from day one** — align DB and Zod before writing tests
2. **Extract the transition map to a shared module** — avoid duplicating `ALLOWED_STATUS_TRANSITIONS` in backend validation and frontend utils
3. **Expand test coverage** — add tests for `open` → `cancelled`, backward transitions, and keyword search/filter query params
4. **Upgrade Node.js to v20+** — Vite production builds fail on Node 16
5. **Add `.env.example`** — commit a template without secrets so setup is clearer for reviewers

---

## Key Learnings

| Area | Takeaway |
|------|----------|
| State machines | Enforce business rules in the application layer (Zod), not just the database — tests can verify the guard runs before writes |
| Idempotent seeds | Never hardcode auto-increment IDs; use natural keys (email) and subquery references |
| Tailwind v4 | Use `@tailwindcss/vite` plugin with `@source` directives — PostCSS config from v3 does not work |
| TDD with integration tests | Supertest + real PostgreSQL catches issues unit tests miss (FK violations, transaction behavior) |
| AI pair programming | Rules files + scoped prompts + human verification = fast iteration without sacrificing quality |

---

## Self-Assessment

| Criterion | Rating | Notes |
|-----------|--------|-------|
| Core requirements met | Complete | All acceptance criteria checked off |
| Code quality | Strong | Layered architecture, parameterized queries, Zod validation |
| Test coverage | Adequate | 5/5 passing; boundary case covered, happy paths covered |
| Documentation | Comprehensive | 12+ lifecycle files, README, API contract |
| Debugging ability | Demonstrated | 6 issues documented and resolved in `debugging-notes.md` |
| AI usage transparency | Full | Documented in `final-ai-usage-summary.md` |

---

## Conclusion

This project demonstrated that a well-structured state machine, enforced at the validation layer and verified by integration tests, provides strong data integrity guarantees with relatively little code. The combination of Cursor rules, phased prompts, and manual verification produced a complete full-stack application in roughly two days — with the debugging and configuration challenges providing the most educational value.
