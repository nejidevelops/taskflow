import { z } from 'zod'

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required")
    .min(3, "Task title must have at least 3 characters")
    .max(150, "Task title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1000 characters'),

  due_date: z
    .string()
    .optional(),
})

export type  TaskFormData = z.infer<typeof taskSchema>