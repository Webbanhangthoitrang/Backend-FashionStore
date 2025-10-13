const request = require("supertest");
const app = require("../app");

describe("Auth API", () => {
  it("should register a new user", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "password123" });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("success", true);
  });

  it("should login a user", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "test@example.com", password: "password123" });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("token");
  });
});

describe("Product API", () => {
  it("should fetch all products", async () => {
    const res = await request(app).get("/products");
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("items");
  });
});

describe("Order API", () => {
  it("should create a new order", async () => {
    const res = await request(app)
      .post("/orders")
      .send({ addressId: 1, paymentMethod: "COD" });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("orderId");
  });
});