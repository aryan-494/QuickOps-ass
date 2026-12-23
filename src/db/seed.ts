
import db from "../config/database";

const agents = [
  {
    id: "A1",
    name: "Anika",
    skills: ["api", "ui"],
    capacity: 4
  },
  {
    id: "A2",
    name: "Dev",
    skills: ["api", "data"],
    capacity: 5
  },
  {
    id: "A3",
    name: "Mira",
    skills: ["ui", "data"],
    capacity: 3
  }
];

const requests = [
  ["R101", "Production API timeout", 1, "api", 3, "2026-11-10T09:00:00.000Z"],
  ["R102", "Dashboard layout broken", 2, "ui", 2, "2026-11-10T09:10:00.000Z"],
  ["R103", "Daily export failing", 1, "data", 2, "2026-11-10T09:20:00.000Z"],
  ["R104", "Add API filter", 3, "api", 1, "2026-11-10T09:30:00.000Z"],
  ["R105", "Security review request", 1, "security", 1, "2026-11-10T09:40:00.000Z"],
  ["R106", "API retry handling", 2, "api", 3, "2026-11-10T09:50:00.000Z"],
  ["R107", "Mobile navigation issue", 2, "ui", 2, "2026-11-10T10:00:00.000Z"],
  ["R108", "Data cleanup", 2, "data", 3, "2026-11-10T10:10:00.000Z"],
  ["R109", "Export field mapping", 3, "data", 1, "2026-11-10T10:20:00.000Z"]
] as const;

export function seedDatabase() {
  const seedTransaction = db.transaction(() => {
    const existingSeed = db
      .prepare("SELECT value FROM app_metadata WHERE key = ?")
      .get("seed_completed") as { value: string } | undefined;

    if (existingSeed) {
      return;
    }

    const insertAgent = db.prepare(`
      INSERT INTO agents (id, name, skills, capacity)
      VALUES (?, ?, ?, ?)
    `);

    for (const agent of agents) {
      insertAgent.run(
        agent.id,
        agent.name,
        JSON.stringify(agent.skills),
        agent.capacity
      );
    }

    const insertRequest = db.prepare(`
      INSERT INTO requests
      (id, title, priority, skill, effort_points, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const request of requests) {
      insertRequest.run(...request);
    }

    db.prepare(`
      INSERT INTO app_metadata (key, value)
      VALUES (?, ?)
    `).run("seed_completed", "true");
  });

  seedTransaction();
}
