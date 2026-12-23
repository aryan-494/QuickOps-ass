
import { CreateRequestInput, Skill } from "./request.types";
import { AppError } from "../../types/common";

const validSkills: Skill[] = ["api", "ui", "data", "security"];

export function validateRequest(body: unknown): CreateRequestInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError("Request body must be an object", 400);
  }

  const data = body as Record<string, unknown>;

  if (typeof data.title !== "string") {
    throw new AppError("Title must be a string", 400);
  }

  const title = data.title.trim();

  if (title.length < 3 || title.length > 120) {
    throw new AppError("Title must contain 3 to 120 characters", 400);
  }

  if (
    typeof data.priority !== "number" ||
    ![1, 2, 3].includes(data.priority)
  ) {
    throw new AppError("Priority must be 1, 2 or 3", 400);
  }

  if (
    typeof data.skill !== "string" ||
    !validSkills.includes(data.skill as Skill)
  ) {
    throw new AppError("Skill must be api, ui, data or security", 400);
  }

  if (
    typeof data.effortPoints !== "number" ||
    !Number.isInteger(data.effortPoints) ||
    data.effortPoints < 1 ||
    data.effortPoints > 5
  ) {
    throw new AppError("Effort points must be an integer between 1 and 5", 400);
  }

  return {
    title,
    priority: data.priority,
    skill: data.skill as Skill,
    effortPoints: data.effortPoints
  };
}
