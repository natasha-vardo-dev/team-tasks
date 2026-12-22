import { randomUUID } from "node:crypto";
import { Router } from "express";
import { CURRENT_USER_ID, memberships, tasks, teams, users } from "../store.js";
import type { Team, TeamSummary, User } from "../types.js";
import { asObject, nullableString, requiredString } from "../validate.js";

export const teamsRouter = Router();

function toSummary(team: Team): TeamSummary {
  return {
    ...team,
    memberCount: memberships.filter((m) => m.teamId === team.id).length,
    openTaskCount: tasks.filter((t) => t.teamId === team.id && t.status !== "done").length,
  };
}

// GET /api/teams — every team with member and open-task counters
teamsRouter.get("/", (_req, res) => {
  res.json(teams.map(toSummary));
});

// GET /api/teams/:id
teamsRouter.get("/:id", (req, res) => {
  const team = teams.find((t) => t.id === req.params.id);
  if (!team) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  res.json(team);
});

// GET /api/teams/:id/members — users in the team
teamsRouter.get("/:id/members", (req, res) => {
  const teamId = req.params.id;
  if (!teams.some((t) => t.id === teamId)) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  const members: User[] = memberships
    .filter((m) => m.teamId === teamId)
    .map((m) => users.find((u) => u.id === m.userId))
    .filter((u): u is User => u !== undefined);
  res.json(members);
});

// POST /api/teams  body: { name, description? }
teamsRouter.post("/", (req, res) => {
  const body = asObject(req.body);
  const team: Team = {
    id: randomUUID(),
    name: requiredString(body.name, "name", 100),
    description: nullableString(body.description, "description"),
    createdAt: new Date().toISOString(),
  };
  teams.push(team);
  // The creator becomes the owner (until auth day, the creator is always CURRENT_USER_ID)
  memberships.push({ userId: CURRENT_USER_ID, teamId: team.id, role: "owner" });
  res.status(201).location(`/api/teams/${team.id}`).json(team);
});

// PATCH /api/teams/:id  body: any subset of { name, description }
teamsRouter.patch("/:id", (req, res) => {
  const team = teams.find((t) => t.id === req.params.id);
  if (!team) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  const body = asObject(req.body);

  const changes: Partial<Team> = {};
  if ("name" in body) changes.name = requiredString(body.name, "name", 100);
  if ("description" in body) changes.description = nullableString(body.description, "description");

  Object.assign(team, changes);
  res.json(team);
});

// Remove items in place, walking backwards so indexes stay valid
function removeWhere<T>(list: T[], shouldRemove: (item: T) => boolean): void {
  for (let i = list.length - 1; i >= 0; i--) {
    if (shouldRemove(list[i])) list.splice(i, 1);
  }
}

// DELETE /api/teams/:id — also deletes the team's tasks and memberships
// (like ON DELETE CASCADE in SQL)
teamsRouter.delete("/:id", (req, res) => {
  const index = teams.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  const [removed] = teams.splice(index, 1);
  removeWhere(tasks, (t) => t.teamId === removed.id);
  removeWhere(memberships, (m) => m.teamId === removed.id);
  res.status(204).end();
});

