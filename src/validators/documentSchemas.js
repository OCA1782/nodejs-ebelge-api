const { z } = require('zod');

const documentTypes = ['E_FATURA', 'E_ARSIV', 'E_ADISYON', 'E_SMM', 'E_MM'];
const statuses = ['DRAFT', 'SENT', 'CANCELLED', 'FAILED'];

const partySchema = z.object({
  taxNo: z.string().min(10).max(11),
  title: z.string().min(2).max(250),
  email: z.string().email().optional(),
  address: z.string().min(3).max(500).optional()
});

const lineSchema = z.object({
  itemName: z.string().min(2).max(250),
  quantity: z.number().positive(),
  unitCode: z.string().min(1).max(10).default('C62'),
  unitPrice: z.number().nonnegative(),
  taxPercent: z.number().min(0).max(100).default(20)
});

const createDocumentSchema = z.object({
  type: z.enum(documentTypes),
  scenario: z.string().min(2).max(50).default('BASIC'),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.string().length(3).default('TRY'),
  supplier: partySchema,
  customer: partySchema,
  notes: z.string().max(1000).optional(),
  lines: z.array(lineSchema).min(1).max(500)
});

const cancelDocumentSchema = z.object({
  reason: z.string().min(3).max(500)
});

const listQuerySchema = z.object({
  type: z.enum(documentTypes).optional(),
  status: z.enum(statuses).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).default(0)
});

module.exports = { createDocumentSchema, cancelDocumentSchema, listQuerySchema };
