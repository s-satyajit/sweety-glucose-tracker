import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";

const testUser = {
  name: "Report Test User",
  email: "reporttest@example.com",
  password: "TestPass123!",
};

const selectedDate = "2026-11-30";

let agent: ReturnType<typeof request.agent>;

beforeEach(async () => {
  agent = request.agent(app);

  await agent.post("/api/auth/register").send(testUser);
});

async function createReading(
  data: Record<string, unknown> = {}
) {
  return agent.post("/api/readings").send({
    reading_date: selectedDate,
    slot: "MORNING",
    value: 110,
    ...data,
  });
}

describe("Reports API", () => {
  describe("GET /api/reports/daily", () => {
    it("should return readings and statistics for the selected date", async () => {
      await createReading({
        slot: "MORNING",
        value: 100,
      });

      await createReading({
        slot: "AFTER_BREAKFAST",
        value: 140,
      });

      const response = await agent.get(
        `/api/reports/daily?date=${selectedDate}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const report = response.body.data.report;

      expect(report).toMatchObject({
        type: "DAILY",
        date: selectedDate,
        count: 2,
        highest: 140,
        lowest: 100,
        average: 120,
      });

      expect(report.readings).toHaveLength(2);
      expect(report.readings[0].reading_date).toBe(selectedDate);
      expect(report.readings[0].slot).toBe("MORNING");
      expect(report.readings[1].slot).toBe("AFTER_BREAKFAST");
    });

    it("should return an empty report when no readings exist", async () => {
      const response = await agent.get(
        `/api/reports/daily?date=${selectedDate}`
      );

      expect(response.status).toBe(200);

      const report = response.body.data.report;

      expect(report).toMatchObject({
        type: "DAILY",
        date: selectedDate,
        count: 0,
        highest: null,
        lowest: null,
        average: null,
      });

      expect(report.readings).toHaveLength(0);
    });
  });

  describe("GET /api/reports/month-to-date", () => {
    it("should include readings from the first day of the month through the selected date", async () => {
      await createReading({
        reading_date: "2026-10-31",
        value: 300,
      });

      await createReading({
        reading_date: "2026-11-01",
        slot: "MORNING",
        value: 100,
      });

      await createReading({
        reading_date: "2026-11-15",
        slot: "MORNING",
        value: 150,
      });

      await createReading({
        reading_date: "2026-11-30",
        slot: "MORNING",
        value: 200,
      });

      const response = await agent.get(
        `/api/reports/month-to-date?date=${selectedDate}`
      );

      expect(response.status).toBe(200);

      const report = response.body.data.report;

      expect(report).toMatchObject({
        type: "MONTH_TO_DATE",
        start_date: "2026-11-01",
        end_date: "2026-11-30",
        count: 3,
        highest: 200,
        lowest: 100,
        average: 150,
      });
    });

    it("should return empty statistics when the selected month has no readings", async () => {
      const response = await agent.get(
        `/api/reports/month-to-date?date=${selectedDate}`
      );

      expect(response.status).toBe(200);

      expect(response.body.data.report).toMatchObject({
        type: "MONTH_TO_DATE",
        start_date: "2026-11-01",
        end_date: "2026-11-30",
        count: 0,
        highest: null,
        lowest: null,
        average: null,
      });
    });
  });

  describe("GET /api/reports/monthly", () => {
    it("should return statistics for the entire previous calendar month", async () => {
      await createReading({
        reading_date: "2026-09-30",
        value: 400,
      });

      await createReading({
        reading_date: "2026-10-01",
        value: 90,
      });

      await createReading({
        reading_date: "2026-10-31",
        value: 210,
      });

      await createReading({
        reading_date: "2026-11-01",
        value: 150,
      });

      const response = await agent.get(
        `/api/reports/monthly?date=${selectedDate}`
      );

      expect(response.status).toBe(200);

      const report = response.body.data.report;

      expect(report).toMatchObject({
        type: "MONTHLY",
        start_date: "2026-10-01",
        end_date: "2026-10-31",
        count: 2,
        highest: 210,
        lowest: 90,
        average: 150,
      });
    });

    it("should return empty statistics when the previous month has no readings", async () => {
      const response = await agent.get(
        `/api/reports/monthly?date=${selectedDate}`
      );

      expect(response.status).toBe(200);

      expect(response.body.data.report).toMatchObject({
        type: "MONTHLY",
        start_date: "2026-10-01",
        end_date: "2026-10-31",
        count: 0,
        highest: null,
        lowest: null,
        average: null,
      });
    });
  });

  describe("Report validation and authentication", () => {
    it("should reject an invalid date", async () => {
      const response = await agent.get(
        "/api/reports/daily?date=2026-02-30"
      );

      expect(response.status).toBe(400);
      expect(response.body.code).toBe("VALIDATION_ERROR");
    });

    it("should reject a future report date", async () => {
      const response = await agent.get(
        "/api/reports/daily?date=2099-01-01"
      );

      expect(response.status).toBe(400);
      expect(response.body.code).toBe("FUTURE_DATE");
    });

    it("should reject report requests without authentication", async () => {
      const response = await request(app).get(
        `/api/reports/daily?date=${selectedDate}`
      );

      expect(response.status).toBe(401);
    });

    it("should not include another user's readings in reports", async () => {
      await createReading({
        slot: "MORNING",
        value: 180,
      });

      const anotherAgent = request.agent(app);

      await anotherAgent.post("/api/auth/register").send({
        name: "Another Report User",
        email: "anotherreportuser@example.com",
        password: "TestPass123!",
      });

      const response = await anotherAgent.get(
        `/api/reports/daily?date=${selectedDate}`
      );

      expect(response.status).toBe(200);

      expect(response.body.data.report).toMatchObject({
        count: 0,
        highest: null,
        lowest: null,
        average: null,
      });

      expect(response.body.data.report.readings).toHaveLength(0);
    });
  });
});
