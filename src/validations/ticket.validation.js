const { z } = require('zod');

const ticketStatusSchema = z.enum([
  'open',
  'in_progress',
  'resolved',
  'closed',
  'cancelled',
]);

const ALLOWED_STATUS_TRANSITIONS = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
};

function isValidStatusTransition(currentStatus, nextStatus) {
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus];
  return Boolean(allowed?.includes(nextStatus));
}

function addTransitionIssue(ctx, currentStatus, nextStatus) {
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus];

  if (!allowed) {
    ctx.addIssue({
      code: 'custom',
      path: ['status'],
      message: `Cannot change status from '${currentStatus}' — ticket is in a terminal state`,
    });
    return;
  }

  ctx.addIssue({
    code: 'custom',
    path: ['status'],
    message: `Invalid status transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: ${allowed.join(', ')}`,
  });
}

const updateTicketStatusBodySchema = z.object({
  status: ticketStatusSchema,
});

const updateTicketStatusSchema = z
  .object({
    currentStatus: ticketStatusSchema,
    status: ticketStatusSchema,
  })
  .superRefine((data, ctx) => {
    if (!isValidStatusTransition(data.currentStatus, data.status)) {
      addTransitionIssue(ctx, data.currentStatus, data.status);
    }
  });

function createUpdateTicketStatusSchema(currentStatus) {
  return updateTicketStatusBodySchema.superRefine((data, ctx) => {
    if (!isValidStatusTransition(currentStatus, data.status)) {
      addTransitionIssue(ctx, currentStatus, data.status);
    }
  });
}

const ticketIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createTicketSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  created_by: z.coerce.number().int().positive(),
  priority: z
    .enum(['low', 'medium', 'high', 'urgent'])
    .optional()
    .default('medium'),
});

const listTicketsQuerySchema = z.object({
  keyword: z.string().trim().optional(),
  status: ticketStatusSchema.optional(),
});

const createCommentSchema = z.object({
  message: z.string().min(1),
  created_by: z.coerce.number().int().positive(),
});

module.exports = {
  ticketStatusSchema,
  ALLOWED_STATUS_TRANSITIONS,
  isValidStatusTransition,
  updateTicketStatusBodySchema,
  updateTicketStatusSchema,
  createUpdateTicketStatusSchema,
  ticketIdParamsSchema,
  createTicketSchema,
  listTicketsQuerySchema,
  createCommentSchema,
};
