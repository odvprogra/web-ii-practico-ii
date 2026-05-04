const { z } = require('zod');

const createTicketSchema = z.object({
  title:          z.string().min(1, 'El título es requerido'),
  description:    z.string().optional(),
  assignedUserId: z.number().int().positive().optional().nullable(),
});

const updateTicketSchema = z.object({
  title:          z.string().min(1, 'El título es requerido').optional(),
  description:    z.string().optional(),
  assignedUserId: z.number().int().positive().optional().nullable(),
});

const statusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed'], {
    errorMap: () => ({ message: 'Estado inválido' }),
  }),
});

module.exports = { createTicketSchema, updateTicketSchema, statusSchema };
