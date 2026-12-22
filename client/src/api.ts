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

// ---- HTTP helper ----

// Set VITE_API_URL in client/.env for other environments (e.g. production).
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

const TIMEOUT_MS = 10_000;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    // fetch() only throws when there is no HTTP response at all
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again.");
  }

  if (!response.ok) {
    // Our server sends { error: "..." }; anything else gets a generic message
    const body = await response.json().catch(() => null);
    const message =
      typeof body?.error === "string" ? body.error : `Request failed (${response.status})`;
    throw new ApiError(response.status, message);
  }

  // 204 No Content has no body to parse
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

// ---- Public functions (future: GET/POST/PATCH to /api/...) ----

export function getMyTeams(): Promise<TeamSummary[]> {
  return request("/teams");
}

export async function getTeam(teamId: string): Promise<TeamDetails> {
  // Two independent requests → run them in parallel
  const [team, members] = await Promise.all([
    request<Team>(`/teams/${teamId}`),
    request<User[]>(`/teams/${teamId}/members`),
  ]);
  return { team, members };
}

export function getTeamTasks(teamId: string): Promise<Task[]> {
  return request(`/tasks?teamId=${encodeURIComponent(teamId)}`);
}

export async function getTask(taskId: string): Promise<TaskDetails> {
  // The task tells us its team, so these requests must run one after another
  const task = await request<Task>(`/tasks/${taskId}`);
  const { team, members } = await getTeam(task.teamId);
  const assignee = members.find((m) => m.id === task.assigneeId) ?? null;
  return { task, team, assignee };
}

export function createTask(teamId: string, input: NewTaskInput): Promise<Task> {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify({ teamId, ...input }),
  });
}

export function updateTaskStatus(taskId: string, status: TaskStatus): Promise<Task> {
  return request(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// Turn any thrown value into a message a person can read.
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}
