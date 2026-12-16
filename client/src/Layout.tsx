import { NavLink, Outlet, Link } from "react-router";
import "./Layout.css";

export default function Layout() {
  return (
    <div className="app">
      <header className="header">
        <div className="container header__inner">
          <Link to="/teams" className="logo">
            <span className="logo__mark" aria-hidden="true">✓</span>
            Team Tasks
          </Link>

          <nav className="nav" aria-label="Main">
            <NavLink to="/teams" className="nav__link">
              Teams
            </NavLink>
            <NavLink to="/tasks" className="nav__link">
              My tasks
            </NavLink>
          </nav>

          <div className="user">
            <span className="avatar" aria-hidden="true">N</span>
            <button type="button" className="btn btn--secondary">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="main container">
        <Outlet />
      </main>
    </div>
  );
}
