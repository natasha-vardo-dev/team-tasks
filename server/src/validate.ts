import { TASK_STATUSES, type TaskStatus } from "./types.js";

// Thrown by the checks below; the error handler in index.ts turns it into a 400 response.
export class ValidationError extends Error {}

// Request bodies arrive as unknown JSON, so we must check them before use.
export function asObject(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  return body as Record<string, unknown>;
}

export function requiredString(value: unknown, field: string, max = 200): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new ValidationError(`${field} is required`);
  }

  if (value.trim().length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }

  return value.trim();
}

// Accepts a string or null. Empty strings become null.
export function nullableString(value: unknown, field: string, max = 2000): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be a string or null`);
  }

  const trimmed = value.trim();

  if (trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }

  return trimmed === "" ? null : trimmed;
}

export function nullableDate(value: unknown, field: string): string | null {
  const text = nullableString(value, field, 10);

  if (text === null) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) {
    throw new ValidationError(`${field} must be a date in YYYY-MM-DD format`);
  }
  return text;
}

export function taskStatus(value: unknown): TaskStatus {
  if (typeof value === "string" && (TASK_STATUSES as string[]).includes(value)) {
    return value as TaskStatus;
  }

  throw new ValidationError(`status must be one of: ${TASK_STATUSES.join(", ")}`);
}
