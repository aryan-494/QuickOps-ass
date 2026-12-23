
import db from "../../config/database";
import { Agent } from "./agent.types";

interface AgentRow {
  id: string;
  name: string;
  skills: string;
  capacity: number;
}

export function getAllAgents(): Agent[] {
  const rows = db.prepare("SELECT * FROM agents ORDER BY id").all() as AgentRow[];

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    skills: JSON.parse(row.skills) as string[],
    capacity: row.capacity
  }));
}
