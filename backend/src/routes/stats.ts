import { Router, type IRouter } from "express";
import { db, tasksTable } from "../db/client.js";
import { eq, and, gte, lte } from "drizzle-orm";
import { getUserFromRequest } from "./auth.js";

const router: IRouter = Router();

const CATEGORIES = ["work", "personal", "health", "learning", "other"] as const;
const PRIORITIES = ["low", "medium", "high"] as const;

function buildDailyStats(date: string, tasks: any[]) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const productivityPercent =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  const byCategory = CATEGORIES.map((cat) => {
    const catTasks = tasks.filter((t) => t.category === cat);
    const catCompleted = catTasks.filter((t) => t.completed).length;
    return {
      category: cat,
      total: catTasks.length,
      completed: catCompleted,
      percent:
        catTasks.length === 0
          ? 0
          : Math.round((catCompleted / catTasks.length) * 100),
    };
  });

  const byPriority = PRIORITIES.map((pri) => {
    const priTasks = tasks.filter((t) => t.priority === pri);
    const priCompleted = priTasks.filter((t) => t.completed).length;
    return {
      priority: pri,
      total: priTasks.length,
      completed: priCompleted,
      percent:
        priTasks.length === 0
          ? 0
          : Math.round((priCompleted / priTasks.length) * 100),
    };
  });

  return {
    date,
    totalTasks: total,
    completedTasks: completed,
    productivityPercent,
    byCategory,
    byPriority,
  };
}

router.get("/daily", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const date =
    typeof req.query.date === "string"
      ? req.query.date
      : new Date().toISOString().split("T")[0];

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.userId, user.id), eq(tasksTable.dueDate, date)));

  res.json(buildDailyStats(date, tasks));
});

router.get("/weekly", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const today = new Date();
  const day = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));

  const weekDays: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    weekDays.push(d.toISOString().split("T")[0]);
  }

  const startDate = weekDays[0];
  const endDate = weekDays[6];

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(
      and(
        eq(tasksTable.userId, user.id),
        gte(tasksTable.dueDate, startDate),
        lte(tasksTable.dueDate, endDate)
      )
    );

  const result = weekDays.map((date) => {
    const dayTasks = tasks.filter((t) => t.dueDate === date);
    return buildDailyStats(date, dayTasks);
  });

  res.json(result);
});

router.get("/monthly", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const month =
    typeof req.query.month === "string"
      ? req.query.month
      : new Date().toISOString().slice(0, 7);

  const [year, mon] = month.split("-").map(Number);
  const startDate = `${year}-${String(mon).padStart(2, "0")}-01`;
  const endDay = new Date(year, mon, 0).getDate();
  const endDate = `${year}-${String(mon).padStart(2, "0")}-${String(endDay).padStart(2, "0")}`;

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(
      and(
        eq(tasksTable.userId, user.id),
        gte(tasksTable.dueDate, startDate),
        lte(tasksTable.dueDate, endDate)
      )
    );

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const productivityPercent =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  const dateMap = new Map<string, any[]>();
  for (const task of tasks) {
    const d = task.dueDate;
    if (!dateMap.has(d)) dateMap.set(d, []);
    dateMap.get(d)!.push(task);
  }

  const dailyBreakdown = Array.from(dateMap.entries())
    .map(([d, dayTasks]) => buildDailyStats(d, dayTasks))
    .sort((a, b) => a.date.localeCompare(b.date));

  let bestDay: string | null = null;
  if (dailyBreakdown.length > 0) {
    const best = dailyBreakdown.reduce((a, b) =>
      b.productivityPercent > a.productivityPercent ? b : a
    );
    bestDay = best.productivityPercent > 0 ? best.date : null;
  }

  const daysWithTasks = dateMap.size;
  const averagePerDay =
    daysWithTasks === 0
      ? 0
      : Math.round((total / daysWithTasks) * 10) / 10;

  res.json({
    month,
    totalTasks: total,
    completedTasks: completed,
    productivityPercent,
    dailyBreakdown,
    bestDay,
    averagePerDay,
  });
});

export default router;
