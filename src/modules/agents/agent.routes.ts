
import { Router } from "express";
import { getAgents } from "./agent.service";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ agents: getAgents() });
});

export default router;
