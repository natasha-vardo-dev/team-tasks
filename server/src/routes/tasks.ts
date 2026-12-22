import { randomUUID } from "node:crypto";
import { Router } from "express";
import { tasks, teams } from "../store.js";
import type { Task } from "../types.js";
import {
  ValidationError,
  asObject,
  nullableDate,
  nullableString,
  requiredString,
  taskStatus,
} from "../validate.js";

export const tasksRouter = Router();

// GET /api/tasks?teamId=t1&status=todo  (both filters are optional)
tasksRouter.get("/", (req, res) => {
  const { teamId, status } = req.query;
  let result = tasks;
  if (typeof teamId === "string") {
    result = result.filter((task) => task.teamId === teamId);
  }
  if (typeof status === "string") {
    const wanted = taskStatus(status);
    result = result.filter((task) => task.status === wanted);
  }
  res.json(result);
});

// GET /api/tasks/:id
tasksRouter.get("/:id", (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(task);
});

// POST /api/tasks  body: { teamId, title, description?, assigneeId?, dueDate? }
tasksRouter.post("/", (req, res) => {
  const body = asObject(req.body);
  const teamId = requiredString(body.teamId, "teamId");
  if (!teams.some((team) => team.id === teamId)) {
    throw new ValidationError("teamId does not match any team");
  }

  // The server decides id, status and createdAt — never trust the client for these.
  const task: Task = {
    id: randomUUID(),
    teamId,
    title: requiredString(body.title, "title"),
    description: nullableString(body.description, "description"),
    status: "todo",
    assigneeId: nullableString(body.assigneeId, "assigneeId", 100),
    dueDate: nullableDate(body.dueDate, "dueDate"),
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);

  // 201 Created + Location header pointing to the new resource
  res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

// PATCH /api/tasks/:id  body: any subset of { title, description, status, assigneeId, dueDate }
tasksRouter.patch("/:id", (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  const body = asObject(req.body);

  // Validate everything first, then apply — so a bad field changes nothing.
  const changes: Partial<Task> = {};
  if ("title" in body) changes.title = requiredString(body.title, "title");
  if ("description" in body) changes.description = nullableString(body.description, "description");
  if ("status" in body) changes.status = taskStatus(body.status);
  if ("assigneeId" in body) changes.assigneeId = nullableString(body.assigneeId, "assigneeId", 100);
  if ("dueDate" in body) changes.dueDate = nullableDate(body.dueDate, "dueDate");

  Object.assign(task, changes);
  res.json(task);
});

// DELETE /api/tasks/:id
tasksRouter.delete("/:id", (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  tasks.splice(index, 1);
  res.status(204).end(); // 204 No Content: success, nothing to return
});
