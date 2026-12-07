const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../src/models/User");
const { setup, login } = require("../src/controllers/authController");
const { errorHandler } = require("../src/middleware/error");

function invoke(handler, req) {
  return new Promise((resolve, reject) => {
    let status = 200;
    const res = {
      status(code) {
        status = code;
        return this;
      },
      json(body) {
        resolve({ status, body });
      }
    };

    Promise.resolve(handler(req, res, reject)).catch(reject);
  });
}

function restoreEnv(name, value) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

function duplicateResponse(error) {
  let status;
  let body;
  errorHandler(error, {}, {
    status(code) {
      status = code;
      return this;
    },
    json(value) {
      body = value;
    }
  }, () => {});
  return { status, body };
}

test("setup creates an approved superadmin who can log in", async (t) => {
  const originalSetupKey = process.env.SETUP_KEY;
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalExists = User.exists;
  const originalCreate = User.create;
  const originalFindOne = User.findOne;
  t.after(() => {
    restoreEnv("SETUP_KEY", originalSetupKey);
    restoreEnv("JWT_SECRET", originalJwtSecret);
    User.exists = originalExists;
    User.create = originalCreate;
    User.findOne = originalFindOne;
  });

  const setupKey = "test-only-setup-key";
  const jwtSecret = "test-only-jwt-secret-long-enough";
  const password = "StrongPass123";
  process.env.SETUP_KEY = setupKey;
  process.env.JWT_SECRET = jwtSecret;

  let createdUser;
  User.exists = async (filter) => {
    assert.deepEqual(filter, { role: "superadmin" });
    return null;
  };
  User.create = async (data) => {
    createdUser = new User(data);
    createdUser.password = await bcrypt.hash(data.password, 12);
    return createdUser;
  };

  const setupResult = await invoke(setup, {
    body: {
      setupKey,
      name: "  Test Admin  ",
      mobile: "9876543210",
      email: " ADMIN@example.com ",
      password
    }
  });

  assert.equal(setupResult.status, 201);
  assert.deepEqual(setupResult.body, {
    success: true,
    message: "Super Admin created"
  });
  assert.equal(createdUser.role, "superadmin");
  assert.equal(createdUser.name, "Test Admin");
  assert.equal(createdUser.email, "admin@example.com");
  assert.equal(createdUser.status, "approved");
  assert.ok(createdUser.approvedAt instanceof Date);
  assert.notEqual(createdUser.password, password);
  assert.equal(await createdUser.comparePassword(password), true);

  User.findOne = (filter) => {
    assert.deepEqual(filter, {
      $or: [{ mobile: "admin@example.com" }, { email: "admin@example.com" }]
    });
    return {
      select: async (fields) => {
        assert.equal(fields, "+password +failedAttempts +lockUntil");
        return createdUser;
      }
    };
  };

  const loginResult = await invoke(login, {
    body: { identifier: "ADMIN@example.com", password }
  });
  assert.equal(loginResult.status, 200);
  assert.equal(jwt.verify(loginResult.body.token, jwtSecret).role, "superadmin");
  assert.equal(loginResult.body.user.role, "superadmin");
  assert.equal(Object.hasOwn(loginResult.body.user, "password"), false);
});

test("setup rejects an incorrect key before checking or creating users", async (t) => {
  const originalSetupKey = process.env.SETUP_KEY;
  const originalExists = User.exists;
  const originalCreate = User.create;
  t.after(() => {
    restoreEnv("SETUP_KEY", originalSetupKey);
    User.exists = originalExists;
    User.create = originalCreate;
  });

  process.env.SETUP_KEY = "test-only-setup-key";
  User.exists = async () => {
    assert.fail("Should not query users before setup-key verification");
  };
  User.create = async () => {
    assert.fail("Should not create a user with an incorrect setup key");
  };

  await assert.rejects(
    invoke(setup, { body: { setupKey: "wrong-key" } }),
    (error) => error.status === 403 && error.code === "BAD_SETUP_KEY"
  );
});

test("duplicate email and mobile errors identify only the conflicting field", () => {
  const cases = [
    {
      key: "email",
      value: "private@example.com",
      message: "An account with this email already exists."
    },
    {
      key: "mobile",
      value: "9876543210",
      message: "An account with this mobile number already exists."
    }
  ];

  for (const { key, value, message } of cases) {
    const result = duplicateResponse({
      code: 11000,
      keyPattern: { [key]: 1 },
      keyValue: { [key]: value }
    });

    assert.equal(result.status, 409);
    assert.equal(result.body.code, "DUPLICATE");
    assert.equal(result.body.field, key);
    assert.equal(result.body.message, message);
    assert.equal(JSON.stringify(result.body).includes(value), false);
  }
});

test("unknown duplicate indexes return a generic safe message", () => {
  const result = duplicateResponse({
    code: 11000,
    keyPattern: { internalField: 1 },
    keyValue: { internalField: "private-value" }
  });

  assert.equal(result.status, 409);
  assert.equal(result.body.field, undefined);
  assert.equal(result.body.message, "A record with the supplied unique value already exists.");
  assert.equal(JSON.stringify(result.body).includes("private-value"), false);
});
