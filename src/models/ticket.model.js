const pool = require('../config/db');

async function createTicket({ title, description, created_by, priority = 'medium' }) {
  const result = await pool.query(
    `INSERT INTO tickets (title, description, priority, status, created_by)
     VALUES ($1, $2, $3, 'open', $4)
     RETURNING id, title, description, priority, status, assigned_to, created_by, created_at, updated_at`,
    [title, description, priority, created_by]
  );

  return result.rows[0];
}

async function findAllTickets({ keyword, status } = {}) {
  const conditions = [];
  const values = [];

  if (keyword) {
    values.push(`%${keyword}%`);
    conditions.push(
      `(title ILIKE $${values.length} OR description ILIKE $${values.length})`
    );
  }

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query(
    `SELECT id, title, description, priority, status, assigned_to, created_by, created_at, updated_at
     FROM tickets
     ${whereClause}
     ORDER BY created_at DESC`,
    values
  );

  return result.rows;
}

async function findTicketById(id) {
  const result = await pool.query(
    `SELECT id, title, description, priority, status, assigned_to, created_by, created_at, updated_at
     FROM tickets
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

async function updateTicketStatus(id, status) {
  const result = await pool.query(
    `UPDATE tickets
     SET status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id, title, description, priority, status, assigned_to, created_by, created_at, updated_at`,
    [status, id]
  );

  return result.rows[0] || null;
}

async function findCommentsByTicketId(ticketId) {
  const result = await pool.query(
    `SELECT id, ticket_id, message, created_by, created_at
     FROM comments
     WHERE ticket_id = $1
     ORDER BY created_at ASC`,
    [ticketId]
  );

  return result.rows;
}

async function addComment(ticketId, { message, created_by }) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const ticketResult = await client.query(
      'SELECT id FROM tickets WHERE id = $1 FOR UPDATE',
      [ticketId]
    );

    if (ticketResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const commentResult = await client.query(
      `INSERT INTO comments (ticket_id, message, created_by)
       VALUES ($1, $2, $3)
       RETURNING id, ticket_id, message, created_by, created_at`,
      [ticketId, message, created_by]
    );

    await client.query('COMMIT');
    return commentResult.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  createTicket,
  findAllTickets,
  findTicketById,
  updateTicketStatus,
  findCommentsByTicketId,
  addComment,
};
