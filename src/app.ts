import express from "express";
import agentRoutes from "./modules/agents/agent.routes";
import requestRoutes from "./modules/requests/request.routes";
import assignmentRoutes from "./modules/assignments/assignment.routes";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "healthy" });
});

app.use("/api/agents", agentRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/assignments", assignmentRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;