import { Link, useParams } from "react-router";
import { getUser, tasks, teams } from "../mocks";
import { formatDate, isOverdue, statusLabel } from "../format";

export default function TaskPage() {
  const { taskId } = useParams(); // from the URL: /tasks/:taskId
  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <section className="page">
        <h1 className="page__title">Task not found</h1>
        <p><Link to="/teams">← Back to teams</Link></p>
      </section>
    );
  }

  const team = teams.find((t) => t.id === task.teamId);

  return (
    <section className="page">
      <p><Link to={`/teams/${task.teamId}`}>← {team?.name ?? "Team"}</Link></p>

      <div className="page__header">
        <h1 className="page__title">{task.title}</h1>
        <span className={`badge badge--${task.status}`}>
          {statusLabel[task.status]}
        </span>
      </div>

      <dl className="details">
        <dt>Assignee</dt>
        <dd>{getUser(task.assigneeId)?.name ?? "Unassigned"}</dd>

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
