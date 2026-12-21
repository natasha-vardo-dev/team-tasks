import { useEffect, useState } from "react";
import { Link } from "react-router";
import { errorMessage, getMyTeams, type TeamSummary } from "../api";

export default function TeamsPage() {
  // null = still loading
  const [teams, setTeams] = useState<TeamSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Changing this number re-runs the effect = "load again".
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // If the page closes before the answer arrives, ignore the answer.
    let ignore = false;

    getMyTeams()
      .then((data) => {
        if (!ignore) setTeams(data);
      })
      .catch((err) => {
        if (!ignore) setError(errorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, [attempt]); // runs when the page opens and after every "Try again"

  function retry() {
    setError(null);
    setTeams(null); // back to "Loading…"
    setAttempt((n) => n + 1);
  }

  return (
    <section className="page">
      <div className="page__header">
        <h1 className="page__title">Teams</h1>
        <button type="button" className="btn btn--primary">
          New team
        </button>
      </div>

      {error ? (
        <div className="state state--error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn--secondary" onClick={retry}>
            Try again
          </button>
        </div>
      ) : teams === null ? (
        <p className="state">Loading teams…</p>
      ) : teams.length === 0 ? (
        <p className="state">You are not in any team yet. Create the first one.</p>
      ) : (
        <div className="grid">
          {teams.map((team) => (
            <Link key={team.id} to={`/teams/${team.id}`} className="card card--link">
              <h2 className="card__title">{team.name}</h2>
              <p className="muted">{team.description ?? "No description"}</p>
              <p className="card__meta">
                {team.memberCount} members · {team.openTaskCount} open tasks
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
