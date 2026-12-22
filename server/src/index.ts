import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";

import { tasksRouter } from "./routes/tasks.js";
import { teamsRouter } from "./routes/teams.js";
import { ValidationError } from "./validate.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

// Allow requests from the Vite dev server
app.use(cors({ origin: CLIENT_ORIGIN }));

// Parse JSON request bodies
app.use(express.json());

// Health check: used to verify the server is up
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok!" });
});

app.use("/api/tasks", tasksRouter);
app.use("/api/teams", teamsRouter);

// Error handler: must have 4 parameters, and must be registered last.
// Express 5 also catches errors thrown inside async handlers.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }
  // Broken JSON in the request body (thrown by express.json())
  if (err instanceof SyntaxError) {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
