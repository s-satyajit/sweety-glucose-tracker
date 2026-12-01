import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

const testUser = {
  name: "Test User",
  email: "testuser@example.com",
  password: "TestPass123!",
};

describe("Authentication API", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
      });

      expect(response.headers["set-cookie"]).toBeDefined();

      expect(response.body.data.user.password_hash).toBeUndefined();
    });

    it("should reject registration with an existing email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe("EMAIL_ALREADY_EXISTS");
    });
  });

  describe("POST /api/auth/login", () => {
    it("should log in with valid credentials", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.headers["set-cookie"]).toBeDefined();
    });

    it("should reject an incorrect password", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: "WrongPassword123!",
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe("INVALID_CREDENTIALS");
    });
  });

  describe("GET /api/auth/me", () => {
    it("should reject requests without an authentication cookie", async () => {
      const response = await request(app).get("/api/auth/me");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should return the authenticated user's profile", async () => {
      const agent = request.agent(app);

      await agent
        .post("/api/auth/register")
        .send(testUser);

      const response = await agent.get("/api/auth/me");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
      });

      expect(response.body.data.user.password_hash).toBeUndefined();
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should log out and invalidate the session cookie", async () => {
      const agent = request.agent(app);

      await agent
        .post("/api/auth/register")
        .send(testUser);

      const logoutResponse = await agent.post("/api/auth/logout");

      expect(logoutResponse.status).toBe(200);
      expect(logoutResponse.body.success).toBe(true);

      const profileResponse = await agent.get("/api/auth/me");

      expect(profileResponse.status).toBe(401);
    });
  });
});
