# Final AI Usage Summary

## Support Ticket Management System — AI-Assisted Development Report

**Candidate:** Raja Sharma  
**Primary AI Tool:** Cursor IDE (Claude / Composer)  
**Assessment Period:** July 19–20, 2026  
**Project:** Support Ticket Management System — Core Tier

---

## 1. Overview

This project was built using a structured, prompt-driven workflow in Cursor IDE. AI was used as an accelerator for boilerplate generation, test scaffolding, and debugging — with human oversight on architecture decisions, code review, and verification at every stage.

---

## 2. Prompt Methodology

### Template-Driven Development

The project used staged prompt templates in `ai-prompts/templates/` to enforce a consistent build order:

| Phase | Template | Output |
|-------|----------|--------|
| 1 | `design.md` | `database/schema.sql`, `database/seed.sql`, `src/config/db.js` |
| 2 | `implementation.md` | `src/app.js`, `src/middleware/validate.js`, `src/validations/ticket.validation.js`, `src/server.js` |
| 3 | `testing.md` | `tests/ticket-status.test.js` |
| 4 | Backend implementation prompt | `src/models/`, `src/controllers/`, `src/routes/` |
| 5 | Frontend prompt | `frontend/src/` components, services, utils |
| 6 | Documentation prompt | `README.md`, lifecycle docs |

Each prompt referenced **Cursor rules** (`.cursor/rules/*.mdc`) to enforce project-specific constraints:

- `database-patterns.mdc` — Pool usage, parameterized queries, idempotent migrations
- `api-validation.mdc` — Zod validation, state-machine rules
- `error-handling.mdc` — Uniform error shape, no stack trace exposure
- `testing-standards.mdc` — State-machine test priority, isolated DB per test
- `react-component-design.mdc` — Component/service separation, Tailwind badge colors

### Prompt Structure Pattern

Every prompt followed a consistent format:

```
@<rule-files> @<spec-or-context>
<Clear instruction>
<Numbered deliverables with exact file paths>
<Specific behavioral requirements>
```

**Example:**
```
@database-patterns.mdc @spec.md
Initialize the PostgreSQL database tier.
Generate:
1. database/schema.sql
2. database/seed.sql
3. src/config/db.js
Ensure all SQL files are completely idempotent.
```

This pattern minimized ambiguity and produced files that matched project conventions on the first attempt.

---

## 3. Token-Saving Workflows

### 3.1 Cursor Rules as Persistent Context

Instead of repeating constraints in every prompt, project rules in `.cursor/rules/` were referenced with `@rule-name.mdc`. This saved tokens by avoiding redundant instructions about:

- SQL parameterization requirements
- Zod validation mandates
- Tailwind badge color standards
- Test isolation patterns

### 3.2 Scoped File References

Prompts used `@filename` to attach only relevant files rather than entire directories:

```
@ticket.validation.js @db.js @app.js
```

This gave the AI precise context without loading the full codebase.

### 3.3 Test-First to Reduce Rework

Writing `tests/ticket-status.test.js` before implementing routes meant:

- API contract was locked early (no back-and-forth on response shapes)
- State-machine rules were encoded as executable assertions
- Implementation prompts could reference failing tests as the target

**Estimated rework avoided:** 2–3 iterations on controller validation logic.

### 3.4 Incremental Phase Prompts

Rather than one mega-prompt for the entire project, work was split into 6 focused phases. Each phase:

- Produced 2–5 files
- Could be verified independently (`npm test`, `npm run dev`)
- Did not require re-explaining prior context (Cursor maintains session history)

### 3.5 Targeted Debug Prompts

When issues arose (CSS not loading, seeding failing), debug prompts included:

- The specific error message or symptom
- Relevant config files (`@vite.config.js`, `@index.css`)
- Terminal output context

This avoided broad "fix my app" prompts that consume tokens exploring unrelated code.

---

## 4. Engineering Choices Influenced by AI

| Decision | AI Contribution | Human Decision |
|----------|----------------|----------------|
| Zod factory schema for state machine | AI generated `createUpdateTicketStatusSchema()` pattern | Human chose controller-level validation over route middleware |
| Email-based seed upsert | AI diagnosed ID collision from test output | Human approved rewrite over TRUNCATE-and-reseed approach |
| `@tailwindcss/vite` over PostCSS | AI identified v4 plugin deprecation | Human verified via `curl` CSS output check |
| `ApiError` class in frontend | AI suggested structured error capture | Human chose toast UI over inline form errors |
| `PATCH` for status updates | AI used semantically correct HTTP method | Human confirmed against test expectations |
| Component split (Form / List / Drawer) | AI proposed decomposition from monolithic dashboard | Human approved for maintainability |

---

## 5. What AI Did Well

- **Boilerplate generation** — Express app shell, Zod schemas, SQL schema, and React component scaffolding were produced quickly and correctly
- **Test scaffolding** — Integration test structure with proper `beforeEach` isolation
- **Debugging** — Diagnosed Tailwind v4 config issues and database default fallbacks from symptoms
- **Documentation** — Generated comprehensive README and lifecycle docs from codebase analysis
- **Convention adherence** — Followed `.cursor/rules/` constraints consistently when referenced in prompts

---

## 6. What Required Human Intervention

| Area | Why Human Was Needed |
|------|---------------------|
| **Scope control** | AI initially generated backend routes when only tests were requested (TDD scope) |
| **Seed collision fix** | Required understanding that test users at IDs 1–2 conflicted with hardcoded seed IDs |
| **Node.js version** | AI cannot upgrade the local Node installation; v16 causes Vite build failures |
| **`cancelled` status gap** | Schema CHECK constraint vs. Zod validation mismatch needs a deliberate schema migration decision |
| **Verification** | All AI output was verified via `npm test`, `npm run db:seed`, and manual browser inspection |
| **Hardcoded user IDs** | Frontend uses `DEFAULT_CUSTOMER_ID = 4` and `DEFAULT_AGENT_ID = 2` — a conscious demo trade-off |

---

## 7. AI Tool Usage Breakdown

| Activity | AI-Generated | Human-Written/Modified | AI Assist % |
|----------|-------------|----------------------|-------------|
| Database schema & seed | 95% | 5% (seed rewrite) | 95% |
| Express app & middleware | 90% | 10% (error handler review) | 90% |
| Zod validation & state machine | 85% | 15% (controller placement) | 85% |
| Models, controllers, routes | 90% | 10% (comments endpoint) | 90% |
| Integration tests | 95% | 5% | 95% |
| React components | 90% | 10% (layout refinement) | 90% |
| Tailwind / Vite config | 70% | 30% (debugging v4 issues) | 70% |
| Documentation (README + lifecycle) | 95% | 5% | 95% |
| Debugging (DB, CSS, seed) | 60% | 40% (running commands, verifying) | 60% |

**Overall estimated AI contribution:** ~85% of code by volume, with 100% human verification.

---

## 8. Lessons Learned

1. **Reference rules, not repetition** — `.cursor/rules/` files are the highest-ROI token savings mechanism
2. **Test-first prompts produce better APIs** — Defining the contract in tests before implementation eliminates ambiguity
3. **Phase prompts beat monolith prompts** — Smaller, focused prompts with exact file paths produce cleaner output
4. **Always verify AI config changes** — Tailwind v4 and database defaults looked correct in code but failed at runtime
5. **Include error output in debug prompts** — Terminal errors and `curl` output dramatically improve AI diagnosis accuracy
6. **Scope prompts explicitly** — "Create only the test file" vs. "Create tests and implementation" prevents unwanted file generation

---

## 9. Prompt Templates Used

| Template | Purpose |
|----------|---------|
| `ai-prompts/templates/design.md` | Database initialization |
| `ai-prompts/templates/implementation.md` | Express shell + validation layer |
| `ai-prompts/templates/testing.md` | Integration test suite |
| `ai-prompts/templates/test-suite-generator-BE.md` | Test generation guidelines |
| Frontend build prompt | React dashboard with Tailwind v4 |
| Debug prompts (ad-hoc) | CSS not loading, seeding failures, DB connection errors |
| Documentation prompt | README + 8 lifecycle files |

---

## 10. Conclusion

AI accelerated development of this full-stack project by approximately 3–4x compared to manual implementation, while Cursor rules and test-driven prompts maintained code quality and architectural consistency. Human oversight was essential for scope control, runtime verification, and resolving environment-specific issues that AI cannot directly fix.
