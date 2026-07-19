## Express App Shell & State Machine Validation Schema

@error-handling.mdc @api-validation.mdc @spec.md Initialize the Express application framework and validation layer. Please generate the following files:

1. `src/app.js`: Initialize Express, configure standard middleware (express.json(), cors()), mount our future API routes under `/api`, and implement a global catch-all error handling middleware that returns `{ error: err.message || "Internal Server Error" }`.
2. `src/middleware/validate.js`: Create a generic validation middleware using Zod that intercepts requests and validates `req.body` or `req.params`.
3. `src/validations/ticket.validation.js`: Define a Zod schema for changing a ticket's status. It must strictly enforce our state machine validation rules before it ever reaches the database:
   - Allowed transitions: Open -> In Progress/Cancelled, In Progress -> Resolved/Cancelled, Resolved -> Closed.
   - Any violation of these paths must throw a clear validation error so the middleware returns a 400 Bad Request.
4. `src/server.js`: Import `src/app.js`, look for a PORT environment variable (default to 5000), and start the server.
