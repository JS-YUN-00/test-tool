import { z } from 'zod'

export const taskStatusSchema = z.enum(['WAITING', 'IN_PROGRESS', 'DONE'])

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().max(2000).optional(),
  assigneeId: z.string().min(1),
})

export const updateTaskSchema = createTaskSchema.extend({
  status: taskStatusSchema,
})
