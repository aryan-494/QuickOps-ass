
import { Router } from "express";
import { runAssignment } from "./assignment.service";

const router = Router();

router.post("/run", (_req, res) => {
  const result = runAssignment();
  res.json(result);
});

export default router;
