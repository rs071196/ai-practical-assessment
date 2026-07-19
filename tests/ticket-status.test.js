require('dotenv').config();

const fs = require('fs');
const path = require('path');
const request = require('supertest');
const pool = require('../src/config/db');
const app = require('../src/app');

describe('Support Ticket API Integration', () => {
  let customerId;
  let agentId;

  beforeAll(async () => {
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schema);
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE comments, tickets, users RESTART IDENTITY CASCADE');

    const customerResult = await pool.query(
      `INSERT INTO users (name, email, role)
       VALUES ('Test Customer', 'customer@test.com', 'Customer')
       RETURNING id`
    );
    const agentResult = await pool.query(
      `INSERT INTO users (name, email, role)
       VALUES ('Test Agent', 'agent@test.com', 'Agent')
       RETURNING id`
    );

    customerId = customerResult.rows[0].id;
    agentId = agentResult.rows[0].id;
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('POST /api/tickets', () => {
    it("creates a ticket with default 'open' status and returns 201", async () => {
      const response = await request(app)
        .post('/api/tickets')
        .send({
          title: 'Cannot log in',
          description: 'The login page returns a 500 error after submitting credentials.',
          created_by: customerId,
        })
        .expect(201);

      expect(response.body).toMatchObject({
        title: 'Cannot log in',
        description:
          'The login page returns a 500 error after submitting credentials.',
        status: 'open',
        priority: 'medium',
        created_by: customerId,
      });
      expect(response.body.id).toEqual(expect.any(Number));
    });
  });

  describe('PATCH /api/tickets/:id/status', () => {
    it("allows a valid transition from 'open' to 'in_progress' and returns 200", async () => {
      const createResponse = await request(app)
        .post('/api/tickets')
        .send({
          title: 'Broken checkout',
          description: 'Checkout fails when applying a discount code.',
          created_by: customerId,
        })
        .expect(201);

      const ticketId = createResponse.body.id;

      const response = await request(app)
        .patch(`/api/tickets/${ticketId}/status`)
        .send({ status: 'in_progress' })
        .expect(200);

      expect(response.body).toMatchObject({
        id: ticketId,
        status: 'in_progress',
      });
    });

    it("blocks an invalid transition from 'open' to 'closed' with 400 and a clear error", async () => {
      const createResponse = await request(app)
        .post('/api/tickets')
        .send({
          title: 'Missing invoice',
          description: 'The customer never received their invoice email.',
          created_by: customerId,
        })
        .expect(201);

      const ticketId = createResponse.body.id;

      const response = await request(app)
        .patch(`/api/tickets/${ticketId}/status`)
        .send({ status: 'closed' })
        .expect(400);

      expect(response.body.error).toMatch(
        /Invalid status transition from 'open' to 'closed'/
      );
      expect(response.body.error).toMatch(/in_progress, cancelled/);
    });
  });

  describe('POST /api/tickets/:id/comments', () => {
    it('appends a comment to a valid ticket and returns 201', async () => {
      const createResponse = await request(app)
        .post('/api/tickets')
        .send({
          title: 'Slow dashboard',
          description: 'Dashboard widgets take over 10 seconds to load.',
          created_by: customerId,
        })
        .expect(201);

      const ticketId = createResponse.body.id;

      const response = await request(app)
        .post(`/api/tickets/${ticketId}/comments`)
        .send({
          message: 'We are investigating the performance issue.',
          created_by: agentId,
        })
        .expect(201);

      expect(response.body).toMatchObject({
        ticket_id: ticketId,
        message: 'We are investigating the performance issue.',
        created_by: agentId,
      });
      expect(response.body.id).toEqual(expect.any(Number));
    });

    it('fails with 404 when the ticket does not exist', async () => {
      const response = await request(app)
        .post('/api/tickets/99999/comments')
        .send({
          message: 'This comment should not be saved.',
          created_by: agentId,
        })
        .expect(404);

      expect(response.body.error).toBe('Ticket not found');
    });
  });
});
