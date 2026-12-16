import { Link, useParams } from "react-router";
import { getMembers, getUser, tasks, teams } from "../mocks";
import { formatDate, isOverdue, statusLabel } from "../format";

export default function TeamPage() {
  const { teamId } = useParams(); // from the URL: /teams/:teamId
  const team = teams.find((t) => t.id === teamId);

  if (!team) {
    return (
      <section className="page">
        <h1 className="page__title">Team not found</h1>
        <p><Link to="/teams">← Back to teams</Link></p>
      </section>
    );
  }

  const teamTasks = tasks.filter((t) => t.teamId === team.id);
  const members = getMembers(team.id);

  return (
    <section className="page">
      <p><Link to="/teams">← All teams</Link></p>

      <div className="page__header">
        <h1 className="page__title">{team.name}</h1>
        <button type="button" className="btn btn--primary">
          New task
        </button>
      </div>

      <p className="muted">
        Members: {members.map((m) => m.name).join(", ")}
      </p>

      <ul className="task-list">
        {teamTasks.map((task) => (
          <li key={task.id}>
            <Link to={`/tasks/${task.id}`} className="task-row">
              <span className="task-row__title">{task.title}</span>
              <span className={`badge badge--${task.status}`}>
                {statusLabel[task.status]}
              </span>
              <span className="muted">
                {getUser(task.assigneeId)?.name ?? "Unassigned"}
              </span>
              <span className={isOverdue(task.dueDate, task.status) ? "overdue" : "muted"}>
                {formatDate(task.dueDate)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
