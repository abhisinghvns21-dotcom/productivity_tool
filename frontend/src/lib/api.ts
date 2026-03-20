/**
 * api.ts — Typed fetch client + React Query hooks
 * Replaces @workspace/api-client-react
 */
import {
  useQuery,
  useMutation,
  type UseQueryOptions,
  type UseMutationOptions,
} from "@tanstack/react-query";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface Task {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high";
  category: "work" | "personal" | "health" | "learning" | "other";
  completed: boolean;
  dueDate: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
  category: "work" | "personal" | "health" | "learning" | "other";
  dueDate: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  category?: "work" | "personal" | "health" | "learning" | "other";
  completed?: boolean;
  dueDate?: string;
}

export interface CategoryStat {
  category: string;
  total: number;
  completed: number;
  percent: number;
}

export interface PriorityStat {
  priority: string;
  total: number;
  completed: number;
  percent: number;
}

export interface DailyStats {
  date: string;
  totalTasks: number;
  completedTasks: number;
  productivityPercent: number;
  byCategory: CategoryStat[];
  byPriority: PriorityStat[];
}

export interface MonthlyStats {
  month: string;
  totalTasks: number;
  completedTasks: number;
  productivityPercent: number;
  dailyBreakdown: DailyStats[];
  bestDay: string | null;
  averagePerDay: number;
}

// ── Fetch helper ──────────────────────────────────────────────────────────────

const BASE = "/api";

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw body;
  }

  return res.json() as Promise<T>;
}

// ── Query keys ────────────────────────────────────────────────────────────────

export const getGetMeQueryKey = () => ["me"] as const;
export const getGetTasksQueryKey = (params?: { date?: string }) =>
  ["tasks", params] as const;
export const getGetDailyStatsQueryKey = (params?: { date?: string }) =>
  ["stats", "daily", params] as const;
export const getGetWeeklyStatsQueryKey = () => ["stats", "weekly"] as const;
export const getGetMonthlyStatsQueryKey = (params?: { month?: string }) =>
  ["stats", "monthly", params] as const;

// ── Auth hooks ────────────────────────────────────────────────────────────────

export function useGetMe(options?: {
  query?: Partial<UseQueryOptions<User>>;
}) {
  return useQuery<User>({
    queryKey: getGetMeQueryKey(),
    queryFn: () => apiFetch<User>("/auth/me"),
    ...options?.query,
  });
}

export function useLogin(options?: {
  mutation?: UseMutationOptions<
    { user: User; message: string },
    { error: string },
    { data: LoginRequest }
  >;
}) {
  return useMutation<
    { user: User; message: string },
    { error: string },
    { data: LoginRequest }
  >({
    mutationFn: ({ data }) =>
      apiFetch("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    ...options?.mutation,
  });
}

export function useRegister(options?: {
  mutation?: UseMutationOptions<
    { user: User; message: string },
    { error: string },
    { data: RegisterRequest }
  >;
}) {
  return useMutation<
    { user: User; message: string },
    { error: string },
    { data: RegisterRequest }
  >({
    mutationFn: ({ data }) =>
      apiFetch("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    ...options?.mutation,
  });
}

export function useLogout(options?: {
  mutation?: UseMutationOptions<{ success: boolean }, unknown, void>;
}) {
  return useMutation<{ success: boolean }, unknown, void>({
    mutationFn: () =>
      apiFetch("/auth/logout", { method: "POST" }),
    ...options?.mutation,
  });
}

// ── Task hooks ────────────────────────────────────────────────────────────────

export function useGetTasks(params?: { date?: string }) {
  const query = params?.date ? `?date=${params.date}` : "";
  return useQuery<Task[]>({
    queryKey: getGetTasksQueryKey(params),
    queryFn: () => apiFetch<Task[]>(`/tasks${query}`),
  });
}

export function useCreateTask(options?: {
  mutation?: UseMutationOptions<Task, { error: string }, { data: CreateTaskRequest }>;
}) {
  return useMutation<Task, { error: string }, { data: CreateTaskRequest }>({
    mutationFn: ({ data }) =>
      apiFetch("/tasks", { method: "POST", body: JSON.stringify(data) }),
    ...options?.mutation,
  });
}

export function useUpdateTask(options?: {
  mutation?: UseMutationOptions<
    Task,
    { error: string },
    { id: number; data: UpdateTaskRequest }
  >;
}) {
  return useMutation<Task, { error: string }, { id: number; data: UpdateTaskRequest }>({
    mutationFn: ({ id, data }) =>
      apiFetch(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    ...options?.mutation,
  });
}

export function useDeleteTask(options?: {
  mutation?: UseMutationOptions<
    { success: boolean },
    { error: string },
    { id: number }
  >;
}) {
  return useMutation<{ success: boolean }, { error: string }, { id: number }>({
    mutationFn: ({ id }) =>
      apiFetch(`/tasks/${id}`, { method: "DELETE" }),
    ...options?.mutation,
  });
}

// ── Stats hooks ───────────────────────────────────────────────────────────────

export function useGetDailyStats(params?: { date?: string }) {
  const query = params?.date ? `?date=${params.date}` : "";
  return useQuery<DailyStats>({
    queryKey: getGetDailyStatsQueryKey(params),
    queryFn: () => apiFetch<DailyStats>(`/stats/daily${query}`),
  });
}

export function useGetWeeklyStats() {
  return useQuery<DailyStats[]>({
    queryKey: getGetWeeklyStatsQueryKey(),
    queryFn: () => apiFetch<DailyStats[]>("/stats/weekly"),
  });
}

export function useGetMonthlyStats(params?: { month?: string }) {
  const query = params?.month ? `?month=${params.month}` : "";
  return useQuery<MonthlyStats>({
    queryKey: getGetMonthlyStatsQueryKey(params),
    queryFn: () => apiFetch<MonthlyStats>(`/stats/monthly${query}`),
  });
}
