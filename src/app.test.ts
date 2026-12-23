
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";

import app from "./app";
import db from "./config/database";
import { initializeDatabase } from "./db/initialize";

function resetDatabase() {
  // Ensure tables exist before clearing them.
  initializeDatabase();

  db.prepare("DELETE FROM requests").run();
  db.prepare("DELETE FROM agents").run();
  db.prepare("DELETE FROM app_metadata").run();

  // Insert the original seed data again.
  initializeDatabase();
}

describe("QuickOps API", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("returns healthy status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("healthy");
  });

  it("returns all seeded agents", async () => {
    const response = await request(app).get("/api/agents");

    expect(response.status).toBe(200);
    expect(response.body.agents).toHaveLength(3);
  });

  it("returns all seeded requests", async () => {
    const response = await request(app).get("/api/requests");

    expect(response.status).toBe(200);
    expect(response.body.requests).toHaveLength(9);
  });

  it("creates a new request", async () => {
    const response = await request(app)
      .post("/api/requests")
      .send({
        title: "Fix payment API",
        priority: 2,
        skill: "api",
        effortPoints: 2,
      });

    expect(response.status).toBe(201);
    expect(response.body.request.title).toBe("Fix payment API");
    expect(response.body.request.assignedAgentId).toBeNull();

    const requestsResponse = await request(app).get("/api/requests");

    expect(requestsResponse.body.requests).toHaveLength(10);
  });

  it("rejects invalid request data", async () => {
    const response = await request(app)
      .post("/api/requests")
      .send({
        title: "AB",
        priority: 5,
        skill: "unknown",
        effortPoints: 0,
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBeDefined();
  });

  it("runs assignment and returns the expected summary", async () => {
    const response = await request(app)
      .post("/api/assignments/run");

    expect(response.status).toBe(200);
    expect(response.body.assignedCount).toBe(6);
    expect(response.body.unassignedCount).toBe(3);

    expect(response.body.unassignedIds).toEqual(
      expect.arrayContaining(["R105", "R106", "R108"])
    );
  });

  it("does not create new assignments when run again", async () => {
    await request(app).post("/api/assignments/run");

    const secondResponse = await request(app)
      .post("/api/assignments/run");

    expect(secondResponse.status).toBe(200);
    expect(secondResponse.body.assignedCount).toBe(0);
    expect(secondResponse.body.unassignedCount).toBe(3);
  });

  it("keeps assignments persisted in the database", async () => {
    await request(app).post("/api/assignments/run");

    const response = await request(app).get("/api/requests");

    const r101 = response.body.requests.find(
      (item: { id: string }) => item.id === "R101"
    );

    expect(r101.assignedAgentId).toBe("A2");
  });
});
