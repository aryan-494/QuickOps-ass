
import { randomUUID } from "node:crypto";
import { AppError } from "../../types/common";
import {
  createRequest,
  getAllRequests
} from "./request.repository";
import { CreateRequestInput } from "./request.types";

export function getRequests() {
  return getAllRequests();
}

export function addRequest(input: CreateRequestInput) {
  const request = {
    id: randomUUID(),
    title: input.title,
    priority: input.priority,
    skill: input.skill,
    effortPoints: input.effortPoints,
    createdAt: new Date().toISOString(),
    assignedAgentId: null,
    unassignedReason: null
  };

  try {
    createRequest(request);
  } catch {
    throw new AppError("Could not create request", 500);
  }

  return request;
}
