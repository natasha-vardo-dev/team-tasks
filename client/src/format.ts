import type { TaskStatus } from "./types";

export const statusLabel: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

// "2026-12-20" -> "20 Dec 2026"
export function formatDate(date: string | null): string {
  if (!date) return "No deadline";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Overdue = has a deadline in the past and is not done yet.
export function isOverdue(dueDate: string | null, status: TaskStatus): boolean {
  if (!dueDate || status === "done") return false;
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  return dueDate < today;
}
