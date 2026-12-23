
import { describe, it, expect } from "vitest";
import { validateRequest } from "./request.validation";

describe("Request validation", () => {
  it("accepts valid request data", () => {
    const result = validateRequest({
      title: "Fix API timeout",
      priority: 1,
      skill: "api",
      effortPoints: 3,
    });

    expect(result).toEqual({
      title: "Fix API timeout",
      priority: 1,
      skill: "api",
      effortPoints: 3,
    });
  });

  it("trims whitespace from the title", () => {
    const result = validateRequest({
      title: "  Fix API timeout  ",
      priority: 1,
      skill: "api",
      effortPoints: 3,
    });

    expect(result.title).toBe("Fix API timeout");
  });

  it("rejects an invalid title", () => {
    expect(() =>
      validateRequest({
        title: "AB",
        priority: 1,
        skill: "api",
        effortPoints: 2,
      })
    ).toThrow("Title must contain 3 to 120 characters");
  });

  it("rejects an invalid priority", () => {
    expect(() =>
      validateRequest({
        title: "Valid title",
        priority: 5,
        skill: "api",
        effortPoints: 2,
      })
    ).toThrow("Priority must be 1, 2 or 3");
  });

  it("rejects an invalid skill", () => {
    expect(() =>
      validateRequest({
        title: "Valid title",
        priority: 1,
        skill: "unknown",
        effortPoints: 2,
      })
    ).toThrow("Skill must be api, ui, data or security");
  });

  it("rejects invalid effort points", () => {
    expect(() =>
      validateRequest({
        title: "Valid title",
        priority: 1,
        skill: "api",
        effortPoints: 0,
      })
    ).toThrow("Effort points must be an integer between 1 and 5");
  });

  it("rejects a non-object request body", () => {
    expect(() => validateRequest(null)).toThrow(
      "Request body must be an object"
    );
  });
});
