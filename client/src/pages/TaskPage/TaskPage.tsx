import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ApiError, errorMessage, getTask, type TaskDetails } from "../../api";
import { formatDate, isOverdue, statusLabel } from "../../format";

// The answer remembers which task it belongs to (forId).
type Result =
  | { forId: string; details: TaskDetails }
  | { forId: string; error: { status: number; message: string } };

export default function TaskPage() {
  const { taskId = "" } = useParams();
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // If the page closes or the URL changes before the answer arrives, ignore it.
    let ignore = false;

    getTask(taskId)
      .then((details) => {
        if (!ignore) setResult({ forId: taskId, details });
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            forId: taskId,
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
  }, [taskId, attempt]); 

  // An answer for another task (we just navigated) counts as "still loading".
  const current = result?.forId === taskId ? result : null;

  if (!current) {
    return (
      <section className="page">
        <p className="state">Loading task…</p>
      </section>
    );
  }

  if ("error" in current) {
    const notFound = current.error.status === 404;
    return (
      <section className="page">
        <h1 className="page__title">{notFound ? "Task not found" : "Could not load the task"}</h1>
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

  const { task, team, assignee } = current.details;

  return (
    <section className="page">
      <p><Link to={`/teams/${team.id}`}>← {team.name}</Link></p>

      <div className="page__header">
        <h1 className="page__title">{task.title}</h1>
        <span className={`badge badge--${task.status}`}>{statusLabel[task.status]}</span>
      </div>

      <dl className="details">
        <dt>Assignee</dt>
        <dd>{assignee?.name ?? "Unassigned"}</dd>

        <dt>Due date</dt>
        <dd className={isOverdue(task.dueDate, task.status) ? "overdue" : undefined}>
          {formatDate(task.dueDate)}
        </dd>

        <dt>Description</dt>
        <dd>{task.description ?? "No description"}</dd>
      </dl>
    </section>
  );
}
