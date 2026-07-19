const express = require('express');
const validate = require('../middleware/validate');
const ticketController = require('../controllers/ticket.controller');
const {
  createTicketSchema,
  listTicketsQuerySchema,
  ticketIdParamsSchema,
  createCommentSchema,
} = require('../validations/ticket.validation');

const router = express.Router();

router.post('/', validate(createTicketSchema), ticketController.createTicket);
router.get('/', validate(listTicketsQuerySchema, 'query'), ticketController.listTickets);
router.patch(
  '/:id/status',
  validate({ params: ticketIdParamsSchema }),
  ticketController.updateTicketStatus
);
router.post(
  '/:id/comments',
  validate({ params: ticketIdParamsSchema, body: createCommentSchema }),
  ticketController.addComment
);
router.get(
  '/:id/comments',
  validate({ params: ticketIdParamsSchema }),
  ticketController.listComments
);

module.exports = router;
