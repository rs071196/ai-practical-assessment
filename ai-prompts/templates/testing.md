@testing-standards.mdc @ticket.validation.js @test-suite-generator-BE.md
Let's generate the comprehensive integration test suite for our support tickets. Create the file `tests/ticket-status.test.js`. 

Using Jest and Supertest, write integration tests that hit our upcoming Express API endpoints. The suite must explicitly verify:
1. Creating a ticket defaults to 'Open' status and returns a 201.
2. A valid state transition works flawlessly (e.g., PUT or PATCH /api/tickets/:id/status moving from 'Open' to 'In Progress') and returns a 200.
3. An invalid state transition is completely blocked (e.g., trying to jump straight from 'Open' to 'Closed') and returns a 400 Bad Request with a clear error message.
4. Appending a comment to a valid ticket works, but fails if the ticket doesn't exist.

Write the code cleanly, assuming we will have standard REST endpoints (`POST /api/tickets`, `PATCH /api/tickets/:id/status`, `POST /api/tickets/:id/comments`).
