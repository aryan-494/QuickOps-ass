
export type Skill = "api" | "ui" | "data" | "security";

export type UnassignedReason =
  | "no_matching_skill"
  | "no_capacity";

export interface RequestItem {
  id: string;
  title: string;
  priority: number;
  skill: Skill;
  effortPoints: number;
  createdAt: string;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
}

export interface CreateRequestInput {
  title: string;
  priority: number;
  skill: Skill;
  effortPoints: number;
}
