import * as mocks from "./mocks";
import type { NewTaskInput, Task, TaskStatus, Team, User } from "./types";

// ---- Response shapes ----

export interface TeamSummary extends Team {
  memberCount: number;
  openTaskCount: number;
}

export interface TeamDetails {
  team: Team;
  members: User[];
}

export interface TaskDetails {
  task: Task;
  team: Team;
  assignee: User | null;
}

// An error with an HTTP-like status, so pages can tell 404 from other failures.
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// ---- Fake server internals (deleted on day 4) ----

const DELAY_MS = 400;

// A copy of the tasks that lives while the tab is open:
// created tasks survive navigation, but disappear on reload.
let tasks: Task[] = [...mocks.tasks];

// Wait, then return a deep copy — like JSON from a real server,
// the page can never accidentally change our "database".
function respond<T>(data: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), DELAY_MS);
  });
}

function fail(status: number, message: string): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new ApiError(status, message)), DELAY_MS);
  });
}

function isMember(teamId: string): boolean {
  return mocks.memberships.some(
    (m) => m.teamId === teamId && m.userId === mocks.CURRENT_USER_ID,
  );
}

// ---- Public functions (future: GET/POST/PATCH to /api/...) ----

// GET /api/teams
export function getMyTeams(): Promise<TeamSummary[]> {
  const result = mocks.getTeamsForUser(mocks.CURRENT_USER_ID).map((team) => ({
    ...team,
    memberCount: mocks.getMembers(team.id).length,
    openTaskCount: tasks.filter((t) => t.teamId === team.id && t.status !== "done").length,
  }));
  return respond(result);
}

// GET /api/teams/:teamId (+ members)
export function getTeam(teamId: string): Promise<TeamDetails> {
  const team = mocks.teams.find((t) => t.id === teamId);
  if (!team || !isMember(teamId)) return fail(404, "Team not found");
  return respond({ team, members: mocks.getMembers(teamId) });
}

// GET /api/teams/:teamId/tasks
export function getTeamTasks(teamId: string): Promise<Task[]> {
  if (!isMember(teamId)) return fail(404, "Team not found");
  return respond(tasks.filter((t) => t.teamId === teamId));
}

// GET /api/tasks/:taskId
export function getTask(taskId: string): Promise<TaskDetails> {
  const task = tasks.find((t) => t.id === taskId);
  if (!task || !isMember(task.teamId)) return fail(404, "Task not found");
  const team = mocks.teams.find((t) => t.id === task.teamId)!;
  return respond({ task, team, assignee: mocks.getUser(task.assigneeId) ?? null });
}

// POST /api/teams/:teamId/tasks
export function createTask(teamId: string, input: NewTaskInput): Promise<Task> {
  if (!isMember(teamId)) return fail(404, "Team not found");
  if (input.title.trim() === "") return fail(400, "Title is required");

  const task: Task = {
    id: crypto.randomUUID(),
    teamId,
    status: "todo",
    createdAt: new Date().toISOString(),
    ...input,
  };
  tasks = [task, ...tasks];
  return respond(task);
}

// PATCH /api/tasks/:taskId
export function updateTaskStatus(taskId: string, status: TaskStatus): Promise<Task> {
  const existing = tasks.find((t) => t.id === taskId);
  if (!existing) return fail(404, "Task not found");

  const updated: Task = { ...existing, status };
  tasks = tasks.map((t) => (t.id === taskId ? updated : t));
  return respond(updated);
}

// Turn any thrown value into a message a person can read.
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}
