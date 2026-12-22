// In-memory "database". Everything is lost when the server restarts.
// On day 6 this file is replaced by PostgreSQL + Drizzle; the routes barely change.

import type { Membership, Task, Team, User } from "./types.js";

// Until login exists (auth day), the server pretends this user is logged in.
export const CURRENT_USER_ID = "u1";

export const users: User[] = [
  { id: "u1", name: "Natallia", email: "natallia@example.com" },
  { id: "u2", name: "Alex", email: "alex@example.com" },
  { id: "u3", name: "Maria", email: "maria@example.com" },
];

export const memberships: Membership[] = [
  { userId: "u1", teamId: "t1", role: "owner" },
  { userId: "u2", teamId: "t1", role: "member" },
  { userId: "u3", teamId: "t1", role: "member" },
  { userId: "u1", teamId: "t2", role: "member" },
  { userId: "u2", teamId: "t2", role: "owner" },
];

export const teams: Team[] = [
  {
    id: "t1",
    name: "Website relaunch",
    description: "New landing page and blog",
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "t2",
    name: "Mobile app",
    description: null,
    createdAt: "2026-12-05T09:30:00Z",
  },
];

export const tasks: Task[] = [
  {
    id: "k1",
    teamId: "t1",
    title: "Design the hero section",
    description: "Headline, subheadline and one call-to-action button.",
    status: "done",
    assigneeId: "u3",
    dueDate: "2026-12-10",
    createdAt: "2026-12-01T11:00:00Z",
  },
  {
    id: "k2",
    teamId: "t1",
    title: "Write the first blog post",
    description: null,
    status: "in_progress",
    assigneeId: "u1",
    dueDate: "2026-12-20",
    createdAt: "2026-12-02T08:00:00Z",
  },
  {
    id: "k3",
    teamId: "t2",
    title: "Set up push notifications",
    description: null,
    status: "todo",
    assigneeId: null,
    dueDate: null,
    createdAt: "2026-12-06T12:00:00Z",
  },
];
