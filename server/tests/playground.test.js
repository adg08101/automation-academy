import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Playground API", () => {
  it("supports customer filtering and pagination", async () => {
    const response = await request(app).get(
      "/api/playground/customers?status=active&page=1&pageSize=1",
    );

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.pagination.page).toBe(1);
  });

  it("returns simulated error codes", async () => {
    const response = await request(app).get("/api/playground/errors/429");

    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe("PLAYGROUND_ERROR");
  });

  it("handles concurrent delay requests", async () => {
    const [left, right] = await Promise.all([
      request(app).get("/api/playground/delay?ms=100"),
      request(app).get("/api/playground/delay?ms=120"),
    ]);

    expect(left.status).toBe(200);
    expect(right.status).toBe(200);
  });
});
