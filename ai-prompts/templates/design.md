# Database Initialization

@database-patterns.mdc @spec.md Initialize the PostgreSQL database tier for our Support Ticket Management System. Generate the following three files:

1. `database/schema.sql`: Create the tables for `users` (id, name, email, role), `tickets` (id, title, description, priority, status, assigned_to, created_by, created_at, updated_at), and `comments` (id, ticket_id, message, created_by, created_at). Use UUIDs or auto-incrementing serial IDs consistently, and apply foreign keys correctly.
2. `database/seed.sql`: Add sample data including a few internal users with roles (e.g., 'Agent', 'Admin', 'Customer') so we can satisfy the seed-only requirement.
3. `src/config/db.js`: Set up the 'pg' connection Pool instance utilizing standard environment variables (PGUSER, PGHOST, PGDATABASE, PGPASSWORD, PGPORT). Ensure it exports the pool cleanly.

Make sure all SQL files are completely idempotent.
