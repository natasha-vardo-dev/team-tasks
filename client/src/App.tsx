import { Navigate, Routes, Route } from "react-router";

import Layout from "./Layout";
import LoginPage from "./pages/LoginPage";
import TeamsPage from "./pages/TeamsPages";
import TeamPage from "./pages/TeamPage/TeamPage";
import TaskPage from "./pages/TaskPage/TaskPage";

import "./pages/pages.css"

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/teams/:teamId" element={<TeamPage />} />
        <Route path="/tasks/:taskId" element={<TaskPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/teams" replace />} />
    </Routes>
  );
}

export default App;
