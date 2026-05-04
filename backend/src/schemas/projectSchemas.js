const { z } = require('zod');

const createProjectSchema = z.object({
  name:        z.string().min(1, 'El nombre es requerido'),
  description: z.string().optional(),
});

const addMemberSchema = z.object({
  email: z.string().email('Email inválido'),
});

module.exports = { createProjectSchema, addMemberSchema };
