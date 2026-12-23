
import { describe, it, expect } from "vitest";
import { assignRequests } from "./assignment.engine";
import { Agent } from "../agents/agent.types";
import { RequestItem } from "../requests/request.types";

const agents: Agent[] = [
  { id: "A1", name: "Anika", skills: ["api", "ui"], capacity: 4 },
  { id: "A2", name: "Dev", skills: ["api", "data"], capacity: 5 },
  { id: "A3", name: "Mira", skills: ["ui", "data"], capacity: 3 },
];

function createRequest(
  id: string,
  skill: RequestItem["skill"],
  effortPoints: number,
  priority = 1,
  createdAt = "2026-11-10T09:00:00.000Z",
  assignedAgentId: string | null = null
): RequestItem {
  return {
    id,
    title: `Request ${id}`,
    skill,
    effortPoints,
    priority,
    createdAt,
    assignedAgentId,
    unassignedReason: null,
  };
}

describe("Assignment engine", () => {
  it("assigns the seeded requests correctly", () => {
    const requests: RequestItem[] = [
      createRequest("R101", "api", 3, 1, "2026-11-10T09:00:00.000Z"),
      createRequest("R102", "ui", 2, 2, "2026-11-10T09:10:00.000Z"),
      createRequest("R103", "data", 2, 1, "2026-11-10T09:20:00.000Z"),
      createRequest("R104", "api", 1, 3, "2026-11-10T09:30:00.000Z"),
      createRequest("R105", "security", 1, 1, "2026-11-10T09:40:00.000Z"),
      createRequest("R106", "api", 3, 2, "2026-11-10T09:50:00.000Z"),
      createRequest("R107", "ui", 2, 2, "2026-11-10T10:00:00.000Z"),
      createRequest("R108", "data", 3, 2, "2026-11-10T10:10:00.000Z"),
      createRequest("R109", "data", 1, 3, "2026-11-10T10:20:00.000Z"),
    ];

    const result = assignRequests({ agents, requests });

    expect(result).toHaveLength(9);

    expect(result.filter((item) => item.agentId !== null)).toHaveLength(6);

    expect(result.find((item) => item.requestId === "R101")?.agentId).toBe("A2");
    expect(result.find((item) => item.requestId === "R103")?.agentId).toBe("A3");
    expect(result.find((item) => item.requestId === "R102")?.agentId).toBe("A1");
    expect(result.find((item) => item.requestId === "R107")?.agentId).toBe("A1");
    expect(result.find((item) => item.requestId === "R104")?.agentId).toBe("A2");
    expect(result.find((item) => item.requestId === "R109")?.agentId).toBe("A2");

    expect(result.find((item) => item.requestId === "R105")?.reason)
      .toBe("no_matching_skill");

    expect(result.find((item) => item.requestId === "R106")?.reason)
      .toBe("no_capacity");

    expect(result.find((item) => item.requestId === "R108")?.reason)
      .toBe("no_capacity");
  });

  it("does not reassign already assigned requests", () => {
    const requests = [
      createRequest("R1", "api", 2, 1, undefined, "A1"),
      createRequest("R2", "ui", 1),
    ];

    const result = assignRequests({ agents, requests });

    expect(result).toHaveLength(1);
    expect(result[0]!.requestId).toBe("R2");
  });

  it("uses existing assignments when calculating remaining capacity", () => {
    const requests = [
      createRequest("R1", "api", 4, 1, undefined, "A1"),
      createRequest("R2", "api", 2),
    ];

    const result = assignRequests({ agents, requests });

    expect(result[0]!.agentId).toBe("A2");
  });

  it("returns no_matching_skill when no agent has the required skill", () => {
    const result = assignRequests({
      agents,
      requests: [createRequest("R1", "security", 1)],
    });

    expect(result[0]!.reason).toBe("no_matching_skill");
  });

 
it("returns no_capacity when matching agents lack capacity", () => {
  const limitedAgents: Agent[] = [
    {
      id: "A1",
      name: "Anika",
      skills: ["api"],
      capacity: 3,
    },
  ];

  const result = assignRequests({
    agents: limitedAgents,
    requests: [createRequest("R1", "api", 5)],
  });

  expect(result[0]!.agentId).toBeNull();
  expect(result[0]!.reason).toBe("no_capacity");
});


  it("uses the lowest agent ID when remaining capacity is tied", () => {
    const tieAgents: Agent[] = [
      { id: "A2", name: "Dev", skills: ["api"], capacity: 3 },
      { id: "A1", name: "Anika", skills: ["api"], capacity: 3 },
    ];

    const result = assignRequests({
      agents: tieAgents,
      requests: [createRequest("R1", "api", 2)],
    });

    expect(result[0]!.agentId).toBe("A1");
  });
});
