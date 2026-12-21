import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ApiError,
  createTask,
  errorMessage,
  getTeam,
  getTeamTasks,
  updateTaskStatus,
  type TeamDetails,
} from "../../api";
import { formatDate, isOverdue, statusLabel } from "../../format";
import NewTaskForm from "../TaskPage/NewTaskForm";
import type { NewTaskInput, Task, TaskStatus } from "../../types";
import "./TeamPage.css";

type Filter = "all" | TaskStatus;

const FILTERS: Filter[] = ["all", "todo", "in_progress", "done"];
const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

type Loaded = TeamDetails & { tasks: Task[] };
type Result =
  | { forId: string; data: Loaded }
  | { forId: string; error: { status: number; message: string } };

export default function TeamPage() {
  const { teamId = "" } = useParams();
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0); // bump to load again
  const [filter, setFilter] = useState<Filter>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    // Two requests in parallel; wait for both.
    Promise.all([getTeam(teamId), getTeamTasks(teamId)])
      .then(([details, tasks]) => {
        if (!ignore) setResult({ forId: teamId, data: { ...details, tasks } });
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            forId: teamId,
            error: {
              status: err instanceof ApiError ? err.status : 500,
              message: errorMessage(err),
            },
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [teamId, attempt]);

  const current = result?.forId === teamId ? result : null;

  if (!current) {
    return (
      <section className="page">
        <p className="state">Loading team…</p>
      </section>
    );
  }

  if ("error" in current) {
    const notFound = current.error.status === 404;
    return (
      <section className="page">
        <h1 className="page__title">{notFound ? "Team not found" : "Could not load the team"}</h1>
        {!notFound && (
          <div className="state state--error" role="alert">
            <p>{current.error.message}</p>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setResult(null); // back to "Loading…"
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
          </div>
        )}
        <p><Link to="/teams">← Back to teams</Link></p>
      </section>
    );
  }

  const { team, members, tasks } = current.data;
  const visibleTasks = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  // Replace the task list inside the loaded data (always a new array).
  function setTasks(update: (prev: Task[]) => Task[]) {
    setResult((prev) =>
      prev && "data" in prev ? { ...prev, data: { ...prev.data, tasks: update(prev.data.tasks) } } : prev,
    );
  }

  // The form waits for this Promise: it shows "Creating…" and errors itself.
  async function handleCreate(input: NewTaskInput) {
    const created = await createTask(team.id, input);
    setTasks((prev) => [created, ...prev]);
    setFilter("all");
    setIsFormOpen(false);
  }

  async function cycleStatus(task: Task) {
    setActionError(null);
    try {
      const updated = await updateTaskStatus(task.id, NEXT_STATUS[task.status]);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  return (
    <div className="team-page">
      <p><Link to="/teams">← All teams</Link></p>

      <div className="page__header">
        <div>
          <h1 className="page__title">{team.name}</h1>
          <p className="muted">Members: {members.map((m) => m.name).join(", ")}</p>
        </div>
        {!isFormOpen && (
          <button type="button" className="btn btn--primary" onClick={() => setIsFormOpen(true)}>
            New task
          </button>
        )}
      </div>

      <div className="team-page__columns">
        <section className="page team-page__list" aria-label="Tasks">
          <div className="filters" role="group" aria-label="Filter by status">
            {FILTERS.map((f) => {
              const count = f === "all" ? tasks.length : tasks.filter((t) => t.status === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  className="filter"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "All" : statusLabel[f]} · {count}
                </button>
              );
            })}
          </div>

          {actionError && <p className="state state--error" role="alert">{actionError}</p>}

          {tasks.length === 0 ? (
            // The team has no tasks at all
            <div className="empty">
              <p>No tasks in this team yet.</p>
              {!isFormOpen && (
                <button type="button" className="btn btn--primary" onClick={() => setIsFormOpen(true)}>
                  Create the first task
                </button>
              )}
            </div>
          ) : visibleTasks.length === 0 ? (
            // There are tasks, but none match the filter
            <div className="empty">
              <p>No tasks with status “{filter === "all" ? "All" : statusLabel[filter]}”.</p>
              <button type="button" className="btn btn--secondary" onClick={() => setFilter("all")}>
                Show all tasks
              </button>
            </div>
          ) : (
            <ul className="task-list">
              {visibleTasks.map((task) => (
                <li key={task.id} className="task-row">
                  <Link to={`/tasks/${task.id}`} className="task-row__title">
                    {task.title}
                  </Link>
                  <button
                    type="button"
                    className={`badge badge--${task.status} badge--button`}
                    onClick={() => cycleStatus(task)}
                    title="Change status"
                  >
                    {statusLabel[task.status]}
                  </button>
                  <span className="muted">
                    {members.find((m) => m.id === task.assigneeId)?.name ?? "Unassigned"}
                  </span>
                  <span className={isOverdue(task.dueDate, task.status) ? "overdue" : "muted"}>
                    {formatDate(task.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {isFormOpen && (
          <div className="team-page__form">
            <NewTaskForm
              members={members}
              onCreate={handleCreate}
              onCancel={() => setIsFormOpen(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
