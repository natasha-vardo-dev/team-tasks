export type TaskStatus = "todo" | "in_progress" | "done";

export const TASK_STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];

export type TeamRole = "owner" | "member";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Membership {
  userId: string;
  teamId: string;
  role: TeamRole;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  createdAt: string; // ISO date-time
}

export interface Task {
  id: string;
  teamId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assigneeId: string | null;
  dueDate: string | null; // "YYYY-MM-DD"
  createdAt: string; // ISO date-time
}

// GET /api/teams adds counters to each team, so the list page needs one request.
export interface TeamSummary extends Team {
  memberCount: number;
  openTaskCount: number;
}
