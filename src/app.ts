
import express from "express";
import agentRoutes from "./modules/agents/agent.routes";
import requestRoutes from "./modules/requests/request.routes";
import assignmentRoutes from "./modules/assignments/assignment.routes";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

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
