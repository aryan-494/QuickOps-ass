
import db from "../../config/database";
import { getAllAgents } from "../agents/agent.repository";
import {
  getAllRequests,
  updateAssignment
} from "../requests/request.repository";
import { assignRequests } from "./assignment.engine";

export function runAssignment() {
  const transaction = db.transaction(() => {
    const agents = getAllAgents();
    const requests = getAllRequests();

    const decisions = assignRequests({
      agents,
      requests
    });

    for (const decision of decisions) {
      updateAssignment(
        decision.requestId,
        decision.agentId,
        decision.reason
      );
    }

    const allRequests = getAllRequests();

    const newlyAssignedCount = decisions.filter(
      (decision) => decision.agentId !== null
    ).length;

    const unassignedRequests = allRequests.filter(
      (request) => request.assignedAgentId === null
    );

    return {
      assignedCount: newlyAssignedCount,
      unassignedCount: unassignedRequests.length,
      unassignedIds: unassignedRequests.map(
        (request) => request.id
      ),
      results: decisions
    };
  });

  return transaction();
}
