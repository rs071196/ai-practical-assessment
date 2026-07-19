# AI Prompts

This directory documents how AI was used during the Support Ticket Management System assessment.

## Structure

| Path | Purpose |
|------|---------|
| [`templates/`](templates/) | Reusable prompt templates for each build phase |
| [`history/`](history/) | Prompt history grouped by activity — what was asked, what AI produced, and what was accepted, changed, or rejected |

## Activity Index

| # | Activity | History File |
|---|----------|--------------|
| 1 | Database setup | [`history/01-database-setup.md`](history/01-database-setup.md) |
| 2 | Express shell & validation | [`history/02-express-validation.md`](history/02-express-validation.md) |
| 3 | Integration tests (TDD) | [`history/03-integration-tests.md`](history/03-integration-tests.md) |
| 4 | Backend API layer | [`history/04-backend-api.md`](history/04-backend-api.md) |
| 5 | Frontend dashboard | [`history/05-frontend-ui.md`](history/05-frontend-ui.md) |
| 6 | Debugging & polish | [`history/06-debugging.md`](history/06-debugging.md) |
| 7 | Documentation & lifecycle | [`history/07-documentation.md`](history/07-documentation.md) |
| 8 | Repository hygiene | [`history/08-repo-hygiene.md`](history/08-repo-hygiene.md) |

## How to Read a History Entry

Each entry captures:

- **Prompt** — the text sent (or a concise summary)
- **AI response** — what the agent generated or diagnosed
- **Accepted** — output kept as-is
- **Changed** — output modified after review
- **Rejected** — output removed or not used, with reason
