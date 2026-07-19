# Prompt History — Repository Hygiene

---

## Prompt 1 — Add node_modules to .gitignore

### Prompt

```
add node modules in gitignore
```

### AI response summary

- Created root `.gitignore` with `node_modules/`, `.env`, logs, `dist/`, `coverage/`, and `.DS_Store`
- Noted that `frontend/.gitignore` already covered frontend-specific paths

### Accepted

- Root `.gitignore` with `node_modules/` and `.env` (secrets protection)

### Changed

- None

### Rejected

- **Committing `.env`** — never added; remains gitignored per security rules

**Why:** `.env` contains database credentials; must not enter version control.

---

## Prompt 2 — Prompt history (this document)

### Prompt

> Prompt History Expectations — Group prompt history by activity under `ai-prompts/`. For each prompt: prompt text/summary, AI response summary, accepted, changed, rejected, and why.

### AI response summary

- Created `ai-prompts/README.md` index and `ai-prompts/history/` with eight activity-grouped files
- Documented accept/change/reject decisions across the full build session

### Accepted

- This history structure (self-referential entry)

### Changed

- N/A

### Rejected

- Dumping raw chat transcripts — rejected; summarized prompts are sufficient for evaluation and avoid noise
