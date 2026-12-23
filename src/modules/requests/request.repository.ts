
import db from "../../config/database";
import { RequestItem } from "./request.types";

interface RequestRow {
  id: string;
  title: string;
  priority: number;
  skill: RequestItem["skill"];
  effort_points: number;
  created_at: string;
  assigned_agent_id: string | null;
  unassigned_reason: RequestItem["unassignedReason"];
}

function mapRequest(row: RequestRow): RequestItem {
  return {
    id: row.id,
    title: row.title,
    priority: row.priority,
    skill: row.skill,
    effortPoints: row.effort_points,
    createdAt: row.created_at,
    assignedAgentId: row.assigned_agent_id,
    unassignedReason: row.unassigned_reason
  };
}

export function getAllRequests(): RequestItem[] {
  const rows = db.prepare(`
    SELECT * FROM requests
    ORDER BY priority, created_at, id
  `).all() as RequestRow[];

  return rows.map(mapRequest);
}

export function createRequest(request: RequestItem): void {
  db.prepare(`
    INSERT INTO requests (
      id, title, priority, skill, effort_points,
      created_at, assigned_agent_id, unassigned_reason
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    request.id,
    request.title,
    request.priority,
    request.skill,
    request.effortPoints,
    request.createdAt,
    request.assignedAgentId,
    request.unassignedReason
  );
}

export function updateAssignment(
  requestId: string,
  agentId: string | null,
  reason: RequestItem["unassignedReason"]
): void {
  db.prepare(`
    UPDATE requests
    SET assigned_agent_id = ?, unassigned_reason = ?
    WHERE id = ? AND assigned_agent_id IS NULL
  `).run(agentId, reason, requestId);
}
