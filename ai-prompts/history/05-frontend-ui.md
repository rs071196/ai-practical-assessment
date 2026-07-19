# Prompt History — Frontend Dashboard

**Cursor rules:** `@react-component-design.mdc`, `@spec.md`, `@error-handling.mdc`, `@api-validation.mdc`

---

## Prompt 1 — Initial dashboard build

### Prompt

> Build React frontend in `frontend/`:
> 1. `frontend/src/services/api.js` — fetch helpers for tickets, create, patch status, comments
> 2. `frontend/src/components/TicketDashboard.jsx` — list with search bar and status filter
> 3. `frontend/src/components/TicketDetailView.jsx` — metadata, comments timeline, status selector, comment form
> 4. Update `App.jsx` and related files

### AI response summary

- Created `api.js` with plain `Error` throwing on failed responses
- Built `TicketDashboard.jsx` as a monolithic list + inline "New Ticket" form
- Built `TicketDetailView.jsx` with status selector limited to valid next states
- Added backend `GET /api/tickets/:id/comments` endpoint so the detail view could load comments
- Two-column layout in `App.jsx`

### Accepted

- Core API service functions and endpoint paths (`/api/tickets`)
- `TicketDetailView.jsx` structure (metadata, comments, status selector)
- Status badge color mapping per react-component-design rules
- Backend comments list endpoint (needed for UI, not in original test suite)

### Changed

- Superseded by Prompt 2 refactor (see below)

### Rejected

- **Monolithic `TicketDashboard.jsx`** — replaced with smaller components in the second prompt
- **Plain `Error` in api.js** — upgraded to `ApiError` class in refactor

**Why:** Second prompt specified a grid layout, separate form/list components, side drawer, and prominent 400 toast — cleaner architecture and better UX.

---

## Prompt 2 — Grid layout, drawer, and error toast

### Prompt

> Build React UI dashboard with Tailwind CSS:
> - Grid: "Create Ticket" form + filterable "Tickets List"
> - Side drawer for ticket details on click
> - Status transition dropdown
> - Comments section in detail view
> - Show prominent toast on 400 Bad Request (invalid state transition)

### AI response summary

- Refactored into `CreateTicketForm.jsx`, `TicketsList.jsx`, `TicketDetailView.jsx`, `ErrorToast.jsx`
- Rewrote `App.jsx` with grid layout and slide-over drawer
- Added `frontend/src/utils/ticketStatus.js` for labels, badge classes, and allowed transitions
- Introduced `ApiError` class capturing `status` and response `body`
- Debounced keyword search

### Accepted

- Component decomposition (form / list / detail / toast)
- `ApiError` + toast pattern for state-machine failures
- Side drawer UX
- `ticketStatus.js` helper module
- Hardcoded demo user IDs (`DEFAULT_CUSTOMER_ID = 4`, `DEFAULT_AGENT_ID = 2`) — conscious trade-off without auth

### Changed

- Removed unused `TicketDashboard.jsx` after split
- Tweaked layout spacing and drawer animation during manual browser review

### Rejected

- **React Error Boundary** — prompt mentioned "error boundary handling" but intent was API 400 toast UX, not a class-based React Error Boundary; toast approach was used instead
- **Modal instead of drawer** — prompt allowed either; drawer was chosen for better list context retention
