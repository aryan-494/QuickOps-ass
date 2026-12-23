
import { Router } from "express";
import { addRequest, getRequests } from "./request.service";
import { validateRequest } from "./request.validation";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ requests: getRequests() });
});

router.post("/", (req, res) => {
  const input = validateRequest(req.body);
  const request = addRequest(input);

  res.status(201).json({ request });
});

export default router;
