-- Support Ticket Management System seed data (idempotent)

BEGIN;

INSERT INTO users (name, email, role) VALUES
    ('Alice Admin', 'alice.admin@example.com', 'Admin'),
    ('Bob Agent', 'bob.agent@example.com', 'Agent'),
    ('Carol Agent', 'carol.agent@example.com', 'Agent'),
    ('Dave Customer', 'dave.customer@example.com', 'Customer'),
    ('Eve Customer', 'eve.customer@example.com', 'Customer')
ON CONFLICT (email) DO UPDATE SET
    name = EXCLUDED.name,
    role = EXCLUDED.role;

INSERT INTO tickets (title, description, priority, status, assigned_to, created_by, created_at, updated_at)
SELECT
    'Cannot reset password',
    'I am unable to reset my password using the forgot-password link.',
    'high',
    'open',
    agent.id,
    customer.id,
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days'
FROM users AS customer
JOIN users AS agent ON agent.email = 'bob.agent@example.com'
WHERE customer.email = 'dave.customer@example.com'
  AND NOT EXISTS (
    SELECT 1
    FROM tickets
    WHERE title = 'Cannot reset password'
      AND created_by = customer.id
  );

INSERT INTO tickets (title, description, priority, status, assigned_to, created_by, created_at, updated_at)
SELECT
    'Billing discrepancy on latest invoice',
    'My March invoice shows a duplicate charge for the premium plan.',
    'urgent',
    'in_progress',
    agent.id,
    customer.id,
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '6 hours'
FROM users AS customer
JOIN users AS agent ON agent.email = 'carol.agent@example.com'
WHERE customer.email = 'eve.customer@example.com'
  AND NOT EXISTS (
    SELECT 1
    FROM tickets
    WHERE title = 'Billing discrepancy on latest invoice'
      AND created_by = customer.id
  );

INSERT INTO tickets (title, description, priority, status, assigned_to, created_by, created_at, updated_at)
SELECT
    'Feature request: dark mode',
    'Would love a dark mode option in the dashboard settings.',
    'low',
    'resolved',
    agent.id,
    customer.id,
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '1 day'
FROM users AS customer
JOIN users AS agent ON agent.email = 'bob.agent@example.com'
WHERE customer.email = 'dave.customer@example.com'
  AND NOT EXISTS (
    SELECT 1
    FROM tickets
    WHERE title = 'Feature request: dark mode'
      AND created_by = customer.id
  );

INSERT INTO comments (ticket_id, message, created_by, created_at)
SELECT
    ticket.id,
    'Thanks for reporting this. We are looking into the password reset flow.',
    agent.id,
    NOW() - INTERVAL '1 day'
FROM tickets AS ticket
JOIN users AS customer ON customer.id = ticket.created_by
JOIN users AS agent ON agent.email = 'bob.agent@example.com'
WHERE ticket.title = 'Cannot reset password'
  AND customer.email = 'dave.customer@example.com'
  AND NOT EXISTS (
    SELECT 1
    FROM comments
    WHERE ticket_id = ticket.id
      AND message = 'Thanks for reporting this. We are looking into the password reset flow.'
  );

INSERT INTO comments (ticket_id, message, created_by, created_at)
SELECT
    ticket.id,
    'I can confirm the duplicate charge and have escalated to billing.',
    agent.id,
    NOW() - INTERVAL '12 hours'
FROM tickets AS ticket
JOIN users AS customer ON customer.id = ticket.created_by
JOIN users AS agent ON agent.email = 'carol.agent@example.com'
WHERE ticket.title = 'Billing discrepancy on latest invoice'
  AND customer.email = 'eve.customer@example.com'
  AND NOT EXISTS (
    SELECT 1
    FROM comments
    WHERE ticket_id = ticket.id
      AND message = 'I can confirm the duplicate charge and have escalated to billing.'
  );

INSERT INTO comments (ticket_id, message, created_by, created_at)
SELECT
    ticket.id,
    'Dark mode has been released in the latest dashboard update.',
    agent.id,
    NOW() - INTERVAL '1 day'
FROM tickets AS ticket
JOIN users AS customer ON customer.id = ticket.created_by
JOIN users AS agent ON agent.email = 'bob.agent@example.com'
WHERE ticket.title = 'Feature request: dark mode'
  AND customer.email = 'dave.customer@example.com'
  AND NOT EXISTS (
    SELECT 1
    FROM comments
    WHERE ticket_id = ticket.id
      AND message = 'Dark mode has been released in the latest dashboard update.'
  );

COMMIT;
