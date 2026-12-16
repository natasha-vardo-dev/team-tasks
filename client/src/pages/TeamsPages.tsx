import { Link } from "react-router";
import { CURRENT_USER_ID, getMembers, getTeamsForUser, tasks } from "../mocks";

export default function TeamsPage() {
  const myTeams = getTeamsForUser(CURRENT_USER_ID);

  return (
    <section className="page">
      <div className="page__header">
        <h1 className="page__title">Teams</h1>
        <button type="button" className="btn btn--primary">
          New team
        </button>
      </div>

      {myTeams.length === 0 ? (
        <p className="muted">You are not in any team yet.</p>
      ) : (
        <div className="grid">
          {myTeams.map((team) => {
            const openTasks = tasks.filter(
              (t) => t.teamId === team.id && t.status !== "done",
            ).length;

            return (
              <Link key={team.id} to={`/teams/${team.id}`} className="card card--link">
                <h2 className="card__title">{team.name}</h2>
                <p className="muted">{team.description ?? "No description"}</p>
                <p className="card__meta">
                  {getMembers(team.id).length} members · {openTasks} open tasks
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
