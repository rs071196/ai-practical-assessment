const ticketModel = require('../models/ticket.model');
const { createUpdateTicketStatusSchema } = require('../validations/ticket.validation');

async function createTicket(req, res, next) {
  try {
    const ticket = await ticketModel.createTicket(req.body);
    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
}

async function listTickets(req, res, next) {
  try {
    const tickets = await ticketModel.findAllTickets(req.query);
    res.status(200).json(tickets);
  } catch (err) {
    next(err);
  }
}

async function updateTicketStatus(req, res, next) {
  try {
    const ticket = await ticketModel.findTicketById(req.params.id);

    if (!ticket) {
      const error = new Error('Ticket not found');
      error.statusCode = 404;
      throw error;
    }

    createUpdateTicketStatusSchema(ticket.status).parse(req.body);

    const updatedTicket = await ticketModel.updateTicketStatus(
      req.params.id,
      req.body.status
    );

    res.status(200).json(updatedTicket);
  } catch (err) {
    if (err.name === 'ZodError') {
      const validationError = new Error(
        err.issues.map((issue) => issue.message).join('; ')
      );
      validationError.statusCode = 400;
      return next(validationError);
    }
    next(err);
  }
}

async function listComments(req, res, next) {
  try {
    const ticket = await ticketModel.findTicketById(req.params.id);

    if (!ticket) {
      const error = new Error('Ticket not found');
      error.statusCode = 404;
      throw error;
    }

    const comments = await ticketModel.findCommentsByTicketId(req.params.id);
    res.status(200).json(comments);
  } catch (err) {
    next(err);
  }
}

async function addComment(req, res, next) {
  try {
    const comment = await ticketModel.addComment(req.params.id, req.body);

    if (!comment) {
      const error = new Error('Ticket not found');
      error.statusCode = 404;
      throw error;
    }

    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTicket,
  listTickets,
  updateTicketStatus,
  listComments,
  addComment,
};
