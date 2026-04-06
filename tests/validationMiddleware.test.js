const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateSignup,
  validateLogin,
  validateTransactionCreate,
  validateTransactionQuery
} = require("../middleware/validationMiddleware");

const runMiddleware = (middleware, req) =>
  new Promise((resolve) => {
    middleware(req, {}, (err) => resolve(err));
  });

test("validateSignup accepts valid payload and normalizes email", async () => {
  const req = {
    body: {
      name: "Demo User",
      email: "DEMO@MAIL.COM",
      password: "secret123",
      role: "viewer"
    }
  };

  const err = await runMiddleware(validateSignup, req);
  assert.equal(err, undefined);
  assert.equal(req.body.email, "demo@mail.com");
});

test("validateSignup rejects incomplete payload", async () => {
  const req = {
    body: {
      email: "demo@mail.com"
    }
  };

  const err = await runMiddleware(validateSignup, req);
  assert.ok(err);
  assert.equal(err.statusCode, 400);
  assert.equal(err.message, "Validation failed");
  assert.ok(Array.isArray(err.details));
  assert.ok(err.details.some((d) => d.field === "name"));
  assert.ok(err.details.some((d) => d.field === "password"));
});

test("validateLogin rejects invalid email format", async () => {
  const req = {
    body: {
      email: "wrong-format",
      password: "secret123"
    }
  };

  const err = await runMiddleware(validateLogin, req);
  assert.ok(err);
  assert.equal(err.statusCode, 400);
  assert.ok(err.details.some((d) => d.field === "email"));
});

test("validateTransactionCreate rejects non-positive amount", async () => {
  const req = {
    body: {
      amount: -20,
      type: "expense",
      category: "Food"
    }
  };

  const err = await runMiddleware(validateTransactionCreate, req);
  assert.ok(err);
  assert.equal(err.statusCode, 400);
  assert.ok(err.details.some((d) => d.field === "amount"));
});

test("validateTransactionQuery accepts paging, search and meta", async () => {
  const req = {
    query: {
      page: "2",
      limit: "5",
      q: "grocery",
      meta: "true"
    }
  };

  const err = await runMiddleware(validateTransactionQuery, req);
  assert.equal(err, undefined);
  assert.equal(req.query.page, 2);
  assert.equal(req.query.limit, 5);
  assert.equal(req.query.q, "grocery");
  assert.equal(req.query.meta, true);
});

test("validateTransactionQuery rejects unexpected query params", async () => {
  const req = {
    query: {
      page: "1",
      badKey: "value"
    }
  };

  const err = await runMiddleware(validateTransactionQuery, req);
  assert.ok(err);
  assert.equal(err.statusCode, 400);
  assert.ok(err.details.some((d) => d.field === "query"));
});
