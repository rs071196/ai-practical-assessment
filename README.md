# Support Ticket Management System

A full-stack support ticket platform with a strict ticket status state machine, REST API backend, and a React dashboard for managing tickets, transitions, and comments.

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS v4     |
| Backend    | Node.js, Express 5                  |
| Database   | PostgreSQL (`pg` connection pool)   |
| Validation | Zod                                 |
| Testing    | Jest, Supertest                     |

---

## Architecture Overview

The project is organized into three primary layers: **database**, **API**, and **UI**.

```
ai-practical-assessment/
├── database/                 # PostgreSQL schema and seed data
│   ├── schema.sql            # Idempotent table definitions
│   └── seed.sql              # Sample users, tickets, and comments
├── scripts/
│   └── db.js                 # CLI helper to apply schema/seed
├── src/                      # Express backend
│   ├── config/
│   │   └── db.js             # pg Pool configuration
│   ├── controllers/
│   │   └── ticket.controller.js
│   ├── middleware/
│   │   └── validate.js       # Generic Zod validation middleware
│   ├── models/
│   │   └── ticket.model.js   # Parameterized SQL queries
│   ├── routes/
│   │   └── ticket.routes.js  # REST route definitions
│   ├── validations/
│   │   └── ticket.validation.js  # Zod schemas + state machine rules
│   ├── app.js                # Express app + global error handler
│   └── server.js             # HTTP server entry point
├── tests/
│   └── ticket-status.test.js # Integration tests (Jest + Supertest)
└── frontend/                 # React dashboard
    └── src/
        ├── App.jsx           # Dashboard shell, drawer, error toast
        ├── components/       # UI modules (forms, lists, detail drawer)
        ├── services/
        │   └── api.js        # Fetch wrappers for backend endpoints
        └── utils/
            └── ticketStatus.js  # Status labels, badges, transition helpers
```

### Request Flow

1. The React UI calls REST endpoints via `frontend/src/services/api.js`.
2. Express routes validate input with Zod (`middleware/validate.js` + `validations/ticket.validation.js`).
3. Controllers orchestrate business logic and call the model layer.
4. Models execute parameterized SQL against PostgreSQL through a shared connection pool.

---

## Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm**
- **PostgreSQL** 14+

---

## Local Installation & Setup

### 1. Clone and install backend dependencies

```bash
git clone <repository-url>
cd ai-practical-assessment
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PGHOST=localhost
PGPORT=5432
PGUSER=your_postgres_user
PGDATABASE=support_ticket_management_system
PGPASSWORD=your_postgres_password
PORT=5000
```

### 3. Initialize the database

Create the PostgreSQL database (once):

```bash
createdb support_ticket_management_system
```

Apply schema and seed data:

```bash
npm run db:setup
```

Individual commands are also available:

```bash
npm run db:schema   # Apply database/schema.sql
npm run db:seed     # Apply database/seed.sql
```

Both SQL files are **idempotent** and safe to re-run.

### 4. Start the Express backend

```bash
npm start
```

The API listens on `http://localhost:5000` by default.

### 5. Install and start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The dashboard runs at `http://localhost:5173`.

Vite proxies `/api` requests to the Express server (`frontend/vite.config.js`), so no CORS configuration is required during local development.

---

## Database Initialization

### Manual setup (alternative to npm scripts)

```bash
# Create database
createdb support_ticket_management_system

# Apply schema
psql -d support_ticket_management_system -f database/schema.sql

# Load sample data
psql -d support_ticket_management_system -f database/seed.sql
```

### Seed data includes

- **5 users** — Admin, Agents, and Customers
- **3 tickets** — across `open`, `in_progress`, and `resolved` states
- **3 comments** — linked to seeded tickets

---

## API Endpoints

Base path: `/api/tickets`

| Method | Path              | Description                              |
|--------|-------------------|------------------------------------------|
| `POST` | `/`               | Create a ticket (defaults to `open`)     |
| `GET`  | `/`               | List tickets (`?keyword=&status=`)       |
| `PATCH`| `/:id/status`     | Update ticket status (state machine)     |
| `POST` | `/:id/comments`   | Add a comment to a ticket                |
| `GET`  | `/:id/comments`   | List comments for a ticket               |

### Example: create a ticket

```bash
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cannot log in",
    "description": "Login page returns a 500 error.",
    "created_by": 4,
    "priority": "high"
  }'
```

### Example: invalid status transition

```bash
curl -X PATCH http://localhost:5000/api/tickets/1/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "closed" }'
```

Response (`400 Bad Request`):

```json
{
  "error": "Invalid status transition from 'open' to 'closed'. Allowed transitions: in_progress, cancelled"
}
```

---

## Ticket Status State Machine

Ticket status changes are governed by a strict state machine enforced in `src/validations/ticket.validation.js` **before** any database write occurs.

### Allowed transitions

| Current Status | Allowed Next Statuses      |
|----------------|----------------------------|
| `open`         | `in_progress`, `cancelled` |
| `in_progress`  | `resolved`, `cancelled`    |
| `resolved`     | `closed`                   |
| `closed`       | *(terminal — no changes)*  |
| `cancelled`    | *(terminal — no changes)*  |

### State diagram

```
                    ┌─────────────┐
                    │    open     │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼                         ▼
     ┌────────────────┐        ┌──────────────┐
     │  in_progress   │        │  cancelled   │ (terminal)
     └───────┬────────┘        └──────────────┘
             │
    ┌────────┼────────┐
    ▼                  ▼
┌──────────┐    ┌──────────────┐
│ resolved │    │  cancelled   │ (terminal)
└────┬─────┘    └──────────────┘
     │
     ▼
┌──────────┐
│  closed  │ (terminal)
└──────────┘
```

### How illegal transitions are rejected

1. A `PATCH /api/tickets/:id/status` request arrives with a target status.
2. The controller loads the ticket's **current** status from the database.
3. Zod validates the request body using `createUpdateTicketStatusSchema(currentStatus)`.
4. If the transition is not in `ALLOWED_STATUS_TRANSITIONS`, validation fails.
5. The global error handler returns **HTTP 400** with a descriptive message:

```json
{
  "error": "Invalid status transition from 'open' to 'closed'. Allowed transitions: in_progress, cancelled"
}
```

No database update is performed when validation fails.

The React dashboard surfaces these `400` responses in a prominent error toast, so users immediately see why a transition was blocked.

---

## Running Tests

Integration tests require a running PostgreSQL instance configured via `.env`.

```bash
npm test
```

Tests cover:

- Ticket creation with default `open` status (`201`)
- Valid status transitions (`200`)
- Invalid status transitions (`400` with clear error message)
- Comment creation and `404` for missing tickets

---

## Frontend Dashboard

The React UI provides:

- **Create Ticket** form alongside a searchable, filterable **Tickets List**
- **Side drawer** with ticket metadata, status transition dropdown, and comments timeline
- **Error toast** for backend validation failures (including state machine violations)

Start the dashboard:

```bash
cd frontend && npm run dev
```

---

## Scripts Reference

| Command            | Description                          |
|--------------------|--------------------------------------|
| `npm start`        | Start Express API server             |
| `npm test`         | Run Jest integration tests           |
| `npm run db:setup` | Apply schema + seed                  |
| `npm run db:schema`| Apply schema only                    |
| `npm run db:seed`  | Apply seed data only                 |
| `cd frontend && npm run dev`    | Start Vite dev server   |
| `cd frontend && npm run build`  | Production build        |

---

## License

ISC
