
import fs from "node:fs";
import path from "node:path";
import db from "../config/database";
import { seedDatabase } from "./seed";

export function initializeDatabase() {
  const schemaPath = path.join(
    process.cwd(),
    "src",
    "db",
    "schema.sql"
  );

  const schema = fs.readFileSync(schemaPath, "utf-8");

  db.exec(schema);

  seedDatabase();

  console.log("Database initialized successfully");
}
