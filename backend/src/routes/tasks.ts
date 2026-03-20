import { Router, type IRouter } from "express";
import { db, tasksTable } from "../db/client.js";
import { eq, and } from "drizzle-orm";
import { CreateTaskBody, UpdateTaskBody, GetTasksQueryParams } from "../../shared/schemas.js";
import { getUserFromRequest } from "./auth.js";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const queryParsed = GetTasksQueryParams.safeParse(req.query);
  const date =
    queryParsed.success && queryParsed.data.date
      ? queryParsed.data.date
      : new Date().toISOString().split("T")[0];

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.userId, user.id), eq(tasksTable.dueDate, date)));

  res.json(tasks);
});

router.post("/", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }

  const { title, description, priority, category, dueDate } = parsed.data;

  const [task] = await db
    .insert(tasksTable)
    .values({
      userId: user.id,
      title,
      description: description || null,
      priority,
      category,
      dueDate,
      completed: false,
    })
    .returning();

  res.status(201).json(task);
});

router.put("/:id", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid task ID" }); return; }

  const existing = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, user.id)))
    .limit(1);
  if (!existing[0]) { res.status(404).json({ error: "Task not found" }); return; }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.priority !== undefined) updates.priority = parsed.data.priority;
  if (parsed.data.category !== undefined) updates.category = parsed.data.category;
  if (parsed.data.completed !== undefined) updates.completed = parsed.data.completed;
  if (parsed.data.dueDate !== undefined) updates.dueDate = parsed.data.dueDate;

  const [task] = await db
    .update(tasksTable)
    .set(updates)
    .where(eq(tasksTable.id, id))
    .returning();

  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid task ID" }); return; }

  const existing = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, user.id)))
    .limit(1);
  if (!existing[0]) { res.status(404).json({ error: "Task not found" }); return; }

  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.json({ success: true, message: "Task deleted" });
});

export default router;
