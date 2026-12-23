
import { Agent } from "../agents/agent.types";
import { RequestItem } from "../requests/request.types";

export interface AssignmentDecision {
  requestId: string;
  agentId: string | null;
  reason: "no_matching_skill" | "no_capacity" | null;
}

export interface AssignmentInput {
  agents: Agent[];
  requests: RequestItem[];
}
