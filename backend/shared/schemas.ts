import { z } from "zod";

// ── Auth ──────────────────────────────────────────────────────────────
export const RegisterBody = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export const LoginBody = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ── Tasks ─────────────────────────────────────────────────────────────
export const CreateTaskBody = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  category: z
    .enum(["work", "personal", "health", "learning", "other"])
    .default("work"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
});

export const UpdateTaskBody = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  category: z
    .enum(["work", "personal", "health", "learning", "other"])
    .optional(),
  completed: z.boolean().optional(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export const GetTasksQueryParams = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

// ── Health ────────────────────────────────────────────────────────────
export const HealthCheckResponse = z.object({ status: z.literal("ok") });

// ── Inferred types ────────────────────────────────────────────────────
export type RegisterRequest = z.infer<typeof RegisterBody>;
export type LoginRequest = z.infer<typeof LoginBody>;
export type CreateTaskRequest = z.infer<typeof CreateTaskBody>;
export type UpdateTaskRequest = z.infer<typeof UpdateTaskBody>;
