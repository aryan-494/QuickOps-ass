
import { AssignmentDecision, AssignmentInput } from "./assignment.types";

export function assignRequests(
  input: AssignmentInput
): AssignmentDecision[] {
  const { agents, requests } = input;

  const remainingCapacity = new Map<string, number>();

  for (const agent of agents) {
    const usedCapacity = requests
      .filter((request) => request.assignedAgentId === agent.id)
      .reduce((total, request) => total + request.effortPoints, 0);

    remainingCapacity.set(
      agent.id,
      agent.capacity - usedCapacity
    );
  }

  const unassignedRequests = requests
    .filter((request) => request.assignedAgentId === null)
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }

      if (a.createdAt !== b.createdAt) {
        return a.createdAt.localeCompare(b.createdAt);
      }

      return a.id.localeCompare(b.id);
    });

  const decisions: AssignmentDecision[] = [];

  for (const request of unassignedRequests) {
    const matchingAgents = agents.filter((agent) =>
      agent.skills.includes(request.skill)
    );

    if (matchingAgents.length === 0) {
      decisions.push({
        requestId: request.id,
        agentId: null,
        reason: "no_matching_skill"
      });

      continue;
    }

    const eligibleAgents = matchingAgents
      .filter((agent) =>
        (remainingCapacity.get(agent.id) ?? 0) >= request.effortPoints
      )
      .sort((a, b) => {
        const capacityA =
          (remainingCapacity.get(a.id) ?? 0) - request.effortPoints;

        const capacityB =
          (remainingCapacity.get(b.id) ?? 0) - request.effortPoints;

        if (capacityA !== capacityB) {
          return capacityB - capacityA;
        }

        return a.id.localeCompare(b.id);
      });

    if (eligibleAgents.length === 0) {
      decisions.push({
        requestId: request.id,
        agentId: null,
        reason: "no_capacity"
      });

      continue;
    }

    const selectedAgent = eligibleAgents[0];

    if (!selectedAgent) {
      continue;
    }

    const currentCapacity =
      remainingCapacity.get(selectedAgent.id) ?? 0;

    remainingCapacity.set(
      selectedAgent.id,
      currentCapacity - request.effortPoints
    );

    decisions.push({
      requestId: request.id,
      agentId: selectedAgent.id,
      reason: null
    });
  }

  return decisions;
}
