export type TaskStatus = "todo" | "in_progress" | "done";

export const TASK_STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];

export type TeamRole = "owner" | "member";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  createdAt: string; // ISO date, e.g. "2026-12-01T10:00:00Z"
}

// Who is in which team, and with what role.
export interface Membership {
  userId: string;
  teamId: string;
  role: TeamRole;
}

export interface Task {
  id: string;
  teamId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assigneeId: string | null; // null = nobody assigned yet
  dueDate: string | null; // "YYYY-MM-DD" or null = no deadline
  createdAt: string;
}

export interface NewTaskInput {
  title: string;
  description: string | null;
  assigneeId: string | null;
  dueDate: string | null;
}
