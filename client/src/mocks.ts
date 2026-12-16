import type { Membership, Task, Team, User } from "./types";

// Pretend this user is logged in.
export const CURRENT_USER_ID = "u1";

export const users: User[] = [
  { id: "u1", name: "Natallia", email: "natallia@example.com" },
  { id: "u2", name: "Alex", email: "alex@example.com" },
  { id: "u3", name: "Maria", email: "maria@example.com" },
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

export const memberships: Membership[] = [
  { userId: "u1", teamId: "t1", role: "owner" },
  { userId: "u2", teamId: "t1", role: "member" },
  { userId: "u3", teamId: "t1", role: "member" },
  { userId: "u1", teamId: "t2", role: "member" },
  { userId: "u2", teamId: "t2", role: "owner" },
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
    teamId: "t1",
    title: "Set up analytics",
    description: "Track page views and sign-ups.",
    status: "todo",
    assigneeId: null,
    dueDate: null,
    createdAt: "2026-12-03T14:20:00Z",
  },
  {
    id: "k4",
    teamId: "t1",
    title: "Fix footer links",
    description: null,
    status: "todo",
    assigneeId: "u2",
    dueDate: "2026-12-12",
    createdAt: "2026-12-04T09:00:00Z",
  },
  {
    id: "k5",
    teamId: "t2",
    title: "Login screen",
    description: "Email + password, link to sign up.",
    status: "in_progress",
    assigneeId: "u2",
    dueDate: "2026-12-18",
    createdAt: "2026-12-05T10:00:00Z",
  },
  {
    id: "k6",
    teamId: "t2",
    title: "Push notifications research",
    description: null,
    status: "todo",
    assigneeId: "u1",
    dueDate: "2027-01-08",
    createdAt: "2026-12-06T16:45:00Z",
  },
];

// ---- Small helpers so pages don't repeat the same searches ----

export function getUser(id: string | null): User | undefined {
  return users.find((u) => u.id === id);
}

export function getTeamsForUser(userId: string): Team[] {
  const teamIds = memberships
    .filter((m) => m.userId === userId)
    .map((m) => m.teamId);
  return teams.filter((t) => teamIds.includes(t.id));
}

export function getMembers(teamId: string): User[] {
  const userIds = memberships
    .filter((m) => m.teamId === teamId)
    .map((m) => m.userId);
  return users.filter((u) => userIds.includes(u.id));
}
