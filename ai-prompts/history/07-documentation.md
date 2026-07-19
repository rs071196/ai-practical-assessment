# Prompt History — Documentation & Lifecycle

---

## Prompt 1 — README

### Prompt

> @spec.md @src/ @database/ @frontend/src/App.jsx — Generate a complete `README.md` with architecture overview, setup instructions, DB init commands, and state-machine rules section.

### AI response summary

- Generated full README from codebase analysis: tech stack table, directory map, setup steps, API summary, state-machine table, and test commands

### Accepted

- Entire README structure and content (verified against actual file paths and npm scripts)

### Changed

- Minor manual tweaks to command examples after running setup locally

### Rejected

- Nothing significant

---

## Prompt 2 — Lifecycle documentation (8 files)

### Prompt

> Generate lifecycle files matching implementation: `requirements-analysis.md`, `acceptance-criteria.md`, `implementation-plan.md`, `design-notes.md`, `api-contract.md`, `test-strategy.md`, `code-review-notes.md`, `final-ai-usage-summary.md`

### AI response summary

- Created all eight markdown files with tables, checklists, architecture diagrams, and references to actual code paths

### Accepted

- All eight files as baseline documentation

### Changed

- `design-notes.md` and `code-review-notes.md` were expanded in a follow-up pass for depth

### Rejected

- Overly generic boilerplate sections that did not reference this project's state machine — rewritten to be implementation-specific

---

## Prompt 3 — Missing files

### Prompt

```
few files are missing
```

### AI response summary

- Audited repo against assessment checklist
- Found empty/missing: `spec.md`, `debugging-notes.md`, `candidate-info.md`, and empty `ai-prompts/templates/*`
- Created/populated all missing files and prompt templates

### Accepted

- `spec.md` (copied from tool-specific spec)
- `debugging-notes.md` with all three resolved runtime issues
- `candidate-info.md` with project summary and lifecycle index
- Populated all five template files under `ai-prompts/templates/`

### Changed

- Templates filled with the actual prompts used during the build (not generic placeholders)

### Rejected

- N/A

---

## Prompt 4 — Reflection and PR description

### Prompt

```
reflection and PR descriptionn?
```

### AI response summary

- Created `reflection.md` (learnings, trade-offs, what went well/poorly)
- Created `pr-description.md` (summary, changes, test plan)

### Accepted

- Both files in full

### Changed

- None

### Rejected

- N/A

---

## Prompt 5 — Tool workflow

### Prompt

```
tool-workflow.md
```

### AI response summary

- Created `tool-workflow.md` documenting Cursor phased workflow, verification commands, and prompt conventions
- Updated `candidate-info.md` to reference it

### Accepted

- `tool-workflow.md` and candidate-info update

### Changed

- None

### Rejected

- N/A
