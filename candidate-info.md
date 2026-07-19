# Candidate Information

**Name:** Raja Sharma  
**Role:** Software Developer  
**Primary Technology Stack:** Node.js, Express, PostgreSQL, React, Vite, Tailwind CSS  
**Primary AI Tool Used:** Cursor (Claude / Composer)  
**Project Option Selected:** Support Ticket Management System (Core Tier Completed)  
**Assessment Start Date:** July 19, 2026  
**Submission Date:** July 20, 2026  

## Project Summary

A responsive, full-stack support ticket management system featuring keyword search, status filtering, and an immutable backend database state-machine enforcement engine that protects data integrity across states.

## Tools Used

- **IDE:** Cursor Code Editor
- **Database:** PostgreSQL 14+
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- **Testing:** Jest + Supertest
- **Validation:** Zod

## Setup Summary

The backend utilizes an Express routing cluster hooked directly into PostgreSQL via `pg`. The frontend leverages Vite with a dev-server proxy to forward `/api` requests to the Express backend on port 5000.

## Lifecycle Documentation

| File | Description |
|------|-------------|
| `requirements-analysis.md` | Functional/non-functional requirements and edge cases |
| `acceptance-criteria.md` | Core requirement checklist |
| `implementation-plan.md` | Phase-by-phase task breakdown |
| `design-notes.md` | Architecture, state machine, validation strategy |
| `api-contract.md` | REST endpoint documentation |
| `test-strategy.md` | Jest/Supertest test mapping |
| `code-review-notes.md` | Systematic review findings |
| `debugging-notes.md` | Runtime issues and resolutions |
| `final-ai-usage-summary.md` | AI workflow and token-saving strategies |
| `reflection.md` | Post-implementation reflection and learnings |
| `pr-description.md` | Pull request summary and test plan |
| `tool-workflow.md` | Cursor IDE phased workflow and verification steps |
| `ai-prompts/history/` | Prompt history grouped by activity (accepted/changed/rejected) |
| `spec.md` | System specification reference |
| `README.md` | Setup and usage guide |

## Quick Start

```bash
npm install
createdb support_ticket_management_system
npm run db:setup
npm start

cd frontend && npm install && npm run dev
npm test
```
