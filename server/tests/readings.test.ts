import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";

const testUser = {
  name: "Reading Test User",
  email: "readingtest@example.com",
  password: "TestPass123!",
};

const testDate = "2026-11-29";

let agent: ReturnType<typeof request.agent>;

beforeEach(async () => {
  agent = request.agent(app);

  await agent.post("/api/auth/register").send(testUser);
});

async function createReading(data: Record<string, unknown> = {}) {
  return agent.post("/api/readings").send({
    reading_date: testDate,
    slot: "MORNING",
    value: 110,
    ...data,
  });
}

describe("Reading CRUD API", () => {
  describe("POST /api/readings", () => {
    it("should create a reading successfully", async () => {
      const response = await createReading();

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.reading).toMatchObject({
        slot: "MORNING",
        value: 110,
      });
    });

    it("should reject a missing glucose value", async () => {
      const response = await agent.post("/api/readings").send({
        reading_date: testDate,
        slot: "MORNING",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Please enter a glucose value."
      );
    });

    it("should reject a decimal glucose value", async () => {
      const response = await createReading({ value: 110.5 });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Value must be a whole number."
      );
    });

    it("should reject glucose values outside the allowed range", async () => {
      const response = await createReading({ value: 30 });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Value must be between 40 and 600 mg/dl."
      );
    });

    it("should reject a future reading date", async () => {
      const response = await createReading({
        reading_date: "2099-01-01",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Date cannot be in the future."
      );
    });

    it("should reject duplicate readings for the same slot and date", async () => {
      await createReading();

      const response = await createReading();

      expect(response.status).toBe(409);
      expect(response.body.message).toBe(
        "You already have a Morning reading for this date."
      );
    });

    it("should reject more than four readings per day", async () => {
      await createReading({ slot: "MORNING" });
      await createReading({ slot: "AFTER_BREAKFAST" });
      await createReading({ slot: "AFTER_LUNCH" });
      await createReading({ slot: "AFTER_DINNER" });

      const response = await createReading({
        slot: "MORNING",
        value: 120,
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "You can add only 4 readings per day."
      );
    });
  });

  describe("GET /api/readings", () => {
    it("should return all readings belonging to the user", async () => {
      await createReading();

      const response = await agent.get("/api/readings");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.readings).toHaveLength(1);
    });
  });

  describe("GET /api/readings/:id", () => {
    it("should return a specific reading", async () => {
      const created = await createReading();
      const readingId = created.body.data.reading.id;

      const response = await agent.get(
        `/api/readings/${readingId}`
      );

      expect(response.status).toBe(200);
      expect(response.body.data.reading.value).toBe(110);
    });

    it("should reject an invalid reading ID", async () => {
      const response = await agent.get("/api/readings/invalid");

      expect(response.status).toBe(400);
    });

    it("should return 404 for a nonexistent reading", async () => {
      const response = await agent.get("/api/readings/999999");

      expect(response.status).toBe(404);
      expect(response.body.code).toBe("READING_NOT_FOUND");
    });
  });

  describe("PATCH /api/readings/:id", () => {
    it("should update an existing reading", async () => {
      const created = await createReading();
      const readingId = created.body.data.reading.id;

      const response = await agent
        .patch(`/api/readings/${readingId}`)
        .send({ value: 145 });

      expect(response.status).toBe(200);
      expect(response.body.data.reading.value).toBe(145);
    });

    it("should reject an empty update", async () => {
      const created = await createReading();
      const readingId = created.body.data.reading.id;

      const response = await agent
        .patch(`/api/readings/${readingId}`)
        .send({});

      expect(response.status).toBe(400);
    });

    it("should reject updating a reading to a duplicate slot", async () => {
      await createReading({ slot: "MORNING" });

      const second = await createReading({
        slot: "AFTER_BREAKFAST",
      });

      const readingId = second.body.data.reading.id;

      const response = await agent
        .patch(`/api/readings/${readingId}`)
        .send({ slot: "MORNING" });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe("DUPLICATE_READING");
    });
  });

  describe("DELETE /api/readings/:id", () => {
    it("should delete an existing reading", async () => {
      const created = await createReading();
      const readingId = created.body.data.reading.id;

      const response = await agent.delete(
        `/api/readings/${readingId}`
      );

      expect(response.status).toBe(200);

      const listResponse = await agent.get("/api/readings");

      expect(listResponse.body.data.readings).toHaveLength(0);
    });

    it("should return 404 when deleting a nonexistent reading", async () => {
      const response = await agent.delete("/api/readings/999999");

      expect(response.status).toBe(404);
      expect(response.body.code).toBe("READING_NOT_FOUND");
    });
  });

  describe("Authentication and ownership", () => {
    it("should reject reading requests without authentication", async () => {
      const response = await request(app).get("/api/readings");

      expect(response.status).toBe(401);
    });

    it("should prevent another user from accessing a reading", async () => {
      const created = await createReading();
      const readingId = created.body.data.reading.id;

      const anotherAgent = request.agent(app);

      await anotherAgent.post("/api/auth/register").send({
        name: "Another User",
        email: "anotheruser@example.com",
        password: "TestPass123!",
      });

      const response = await anotherAgent.get(
        `/api/readings/${readingId}`
      );

      expect(response.status).toBe(404);
      expect(response.body.code).toBe("READING_NOT_FOUND");
    });
  });
});
