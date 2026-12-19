
jest.setTimeout(60000);

const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const os = require("os");

process.env.JWT_SECRET = "test_secret_for_jest_only";
process.env.CLIENT_URL = "http://localhost:5173";

jest.mock("../src/services/geminiService", () => ({
  generateOutingPlans: jest.fn()
}));

const app = require("../src/app");

const User = require("../src/models/User");
const Outing = require("../src/models/Outing");
const Budget = require("../src/models/Budget");
const Plan = require("../src/models/Plan");
const Expense = require("../src/models/Expense");

const { generateOutingPlans } = require("../src/services/geminiService");

// Connect to separate test database
beforeAll(async () => {
  await mongoose.connect(
    "mongodb://127.0.0.1:27017/broke-but-booked-test",
    {
      runtimeAdapters: { os },
      serverSelectionTimeoutMS: 10000
    }
  );
});

// Clean database after every test
afterEach(async () => {
  await Expense.deleteMany({});
  await Plan.deleteMany({});
  await Budget.deleteMany({});
  await Outing.deleteMany({});
  await User.deleteMany({});
  jest.clearAllMocks();
});

// Close database connection
afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

// Helper: Register user and return token
const registerUser = async (name, email) => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name,
      email,
      password: "test123456"
    });

  return response.body.token;
};

// Helper: Create outing
const createTestOuting = async (token) => {
  return request(app)
    .post("/api/outings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Lonavala Weekend Trip",
      description: "A fun trip with friends",
      city: "Lonavala",
      date: "2027-01-15"
    });
};

// Helper: Create outing and return its ID
const createOutingId = async (token) => {
  const response = await createTestOuting(token);
  return response.body.outing._id;
};

// Helper: Submit a budget
const submitBudget = async (token, outingId, maxBudget) => {
  return request(app)
    .post("/api/budgets")
    .set("Authorization", `Bearer ${token}`)
    .send({
      outingId,
      maxBudget,
      mood: "Adventure",
      transportPreference: "Car",
      activityInterests: ["Trekking", "Food"]
    });
};

// Sample AI response
const sampleAIPlans = {
  plans: [
    {
      title: "Lakeside Adventure",
      description: "A relaxing day near the lake.",
      estimatedCost: 800,
      activities: ["Boating", "Photography"],
      foodSuggestions: ["Local snacks"],
      transportSuggestion: "Shared car",
      reason: "Fits the group's adventure interests."
    },
    {
      title: "Green Valley Escape",
      description: "Explore nature and scenic views.",
      estimatedCost: 900,
      activities: ["Trekking", "Sightseeing"],
      foodSuggestions: ["Local food"],
      transportSuggestion: "Public transport",
      reason: "Affordable outdoor experience."
    },
    {
      title: "Cafe and Chill",
      description: "A relaxed cafe outing.",
      estimatedCost: 700,
      activities: ["Cafe hopping", "Walking"],
      foodSuggestions: ["Cafe meals"],
      transportSuggestion: "Shared car",
      reason: "A budget-friendly relaxed outing."
    }
  ]
};

describe("BROKE BUT BOOKED API", () => {

  // TEST 1: Health check
  test("Health check should return success", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

  // TEST 2: Unknown route
  test("Unknown route should return 404", async () => {
    const response = await request(app).get("/api/unknown-route");

    expect(response.statusCode).toBe(404);
  });

  // TEST 3: Successful registration
  test("Should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "test123456"
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();

    const savedUser = await User.findOne({
      email: "test@example.com"
    });

    expect(savedUser).not.toBeNull();

    const passwordMatches = await bcrypt.compare(
      "test123456",
      savedUser.password
    );

    expect(passwordMatches).toBe(true);
  });

  // TEST 4: Missing registration fields
  test("Should reject registration with missing fields", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com"
      });

    expect(response.statusCode).toBe(400);
  });

  // TEST 5: Duplicate email
  test("Should reject duplicate email registration", async () => {
    await User.create({
      name: "Existing User",
      email: "test@example.com",
      password: await bcrypt.hash("test123456", 10)
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Another User",
        email: "test@example.com",
        password: "test123456"
      });

    expect(response.statusCode).toBe(409);
  });

  // TEST 6: Incorrect login password
  test("Should reject login with incorrect password", async () => {
    await User.create({
      name: "Test User",
      email: "test@example.com",
      password: await bcrypt.hash("correct123", 10)
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "wrong123"
      });

    expect(response.statusCode).toBe(401);
  });

  // TEST 7: Successful login
  test("Should login successfully with correct credentials", async () => {
    await User.create({
      name: "Test User",
      email: "test@example.com",
      password: await bcrypt.hash("correct123", 10)
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "correct123"
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });

  // TEST 8: Reject access without token
  test("Should reject access to profile without token", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.statusCode).toBe(401);
  });

  // TEST 9: Reject invalid token
  test("Should reject access with invalid token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid_token");

    expect(response.statusCode).toBe(401);
  });

  // TEST 10: Allow access with valid token
  test("Should allow access with valid token", async () => {
    const token = await registerUser(
      "Protected User",
      "protected@example.com"
    );

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.user.email).toBe("protected@example.com");
    expect(response.body.user.password).toBeUndefined();
  });

  // TEST 11: Create outing
  test("Should create an outing successfully", async () => {
    const token = await registerUser("Creator", "creator@example.com");

    const response = await createTestOuting(token);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.outing.title).toBe("Lonavala Weekend Trip");
    expect(response.body.outing.inviteCode).toBeDefined();
    expect(response.body.outing.members).toHaveLength(1);
  });

  // TEST 12: Reject outing creation without token
  test("Should reject outing creation without authentication", async () => {
    const response = await request(app)
      .post("/api/outings")
      .send({
        title: "Weekend Trip",
        city: "Pune",
        date: "2027-01-15"
      });

    expect(response.statusCode).toBe(401);
  });

  // TEST 13: Fetch user's outings
  test("Should fetch outings belonging to logged-in user", async () => {
    const token = await registerUser("Creator", "creator@example.com");

    await createTestOuting(token);

    const response = await request(app)
      .get("/api/outings")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.outings).toHaveLength(1);
  });

  // TEST 14: Join outing
  test("Should allow another user to join an outing", async () => {
    const creatorToken = await registerUser(
      "Creator",
      "creator@example.com"
    );

    const outingResponse = await createTestOuting(creatorToken);
    const inviteCode = outingResponse.body.outing.inviteCode;

    const friendToken = await registerUser(
      "Friend",
      "friend@example.com"
    );

    const response = await request(app)
      .post("/api/outings/join")
      .set("Authorization", `Bearer ${friendToken}`)
      .send({ inviteCode });

    expect(response.statusCode).toBe(200);

    const savedOuting = await Outing.findOne({ inviteCode });
    expect(savedOuting.members).toHaveLength(2);
  });

  // TEST 15: Create budget
  test("Should create a budget successfully", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    const response = await submitBudget(token, outingId, 1500);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.budget.maxBudget).toBe(1500);
  });

  // TEST 16: Reject invalid budget
  test("Should reject zero or negative budget", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    const response = await request(app)
      .post("/api/budgets")
      .set("Authorization", `Bearer ${token}`)
      .send({
        outingId,
        maxBudget: 0
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // TEST 17: Prevent duplicate budget
  test("Should reject duplicate budget submission", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1500);

    const response = await submitBudget(token, outingId, 2000);

    expect(response.statusCode).toBe(409);
  });

  // TEST 18: Get own budget
  test("Should retrieve the logged-in user's budget", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1800);

    const response = await request(app)
      .get(`/api/budgets/${outingId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.budget.maxBudget).toBe(1800);
  });

  // TEST 19: Update own budget
  test("Should update the logged-in user's budget", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1500);

    const response = await request(app)
      .put(`/api/budgets/${outingId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        maxBudget: 2000,
        mood: "Relaxed"
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.budget.maxBudget).toBe(2000);
    expect(response.body.budget.mood).toBe("Relaxed");
  });

  // TEST 20: Calculate group affordability
  test("Should calculate group affordability using the lowest budget", async () => {
    const creatorToken = await registerUser(
      "Creator",
      "creator@example.com"
    );

    const outingResponse = await createTestOuting(creatorToken);
    const outingId = outingResponse.body.outing._id;
    const inviteCode = outingResponse.body.outing.inviteCode;

    const friendToken = await registerUser(
      "Friend",
      "friend@example.com"
    );

    await request(app)
      .post("/api/outings/join")
      .set("Authorization", `Bearer ${friendToken}`)
      .send({ inviteCode });

    await submitBudget(creatorToken, outingId, 2000);
    await submitBudget(friendToken, outingId, 1200);

    const response = await request(app)
      .get(`/api/budgets/${outingId}/group-affordability`)
      .set("Authorization", `Bearer ${creatorToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.groupAffordability).toBe(1200);
    expect(response.body.submittedCount).toBe(2);
  });

  // TEST 21: Generate AI plans
  test("Should generate exactly 3 affordable AI plans", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1000);

    generateOutingPlans.mockResolvedValue(
      JSON.stringify(sampleAIPlans)
    );

    const response = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.groupBudget).toBe(1000);
    expect(response.body.plans).toHaveLength(3);

    response.body.plans.forEach((plan) => {
      expect(plan.estimatedCost).toBeLessThanOrEqual(1000);
    });
  });

  // TEST 22: Reject AI generation without budgets
  test("Should reject AI plan generation when no budgets are submitted", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    const response = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("No budgets submitted yet.");

    expect(generateOutingPlans).not.toHaveBeenCalled();
  });

  // TEST 23: Reject plans exceeding group budget
  test("Should reject AI plans that exceed the group budget", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 500);

    const expensivePlans = {
      plans: [
        {
          ...sampleAIPlans.plans[0],
          estimatedCost: 1500
        }
      ]
    };

    generateOutingPlans.mockResolvedValue(
      JSON.stringify(expensivePlans)
    );

    const response = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Unable to generate 3 valid plans within the group budget. Please try again."
    );
  });

  // TEST 24: Vote for a plan
  test("Should allow an outing member to vote for a plan", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1000);

    generateOutingPlans.mockResolvedValue(
      JSON.stringify(sampleAIPlans)
    );

    const generatedResponse = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    const planId = generatedResponse.body.plans[0]._id;

    const voteResponse = await request(app)
      .post(`/api/plans/${planId}/vote`)
      .set("Authorization", `Bearer ${token}`);

    expect(voteResponse.statusCode).toBe(200);
    expect(voteResponse.body.success).toBe(true);
    expect(voteResponse.body.voteCount).toBe(1);
  });

  // TEST 25: Prevent duplicate voting
  test("Should prevent a user from voting for the same plan twice", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1000);

    generateOutingPlans.mockResolvedValue(
      JSON.stringify(sampleAIPlans)
    );

    const generatedResponse = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    const planId = generatedResponse.body.plans[0]._id;

    await request(app)
      .post(`/api/plans/${planId}/vote`)
      .set("Authorization", `Bearer ${token}`);

    const secondVote = await request(app)
      .post(`/api/plans/${planId}/vote`)
      .set("Authorization", `Bearer ${token}`);

    expect(secondVote.statusCode).toBe(409);
    expect(secondVote.body.success).toBe(false);
  });

  // TEST 26: Retrieve plan results
  test("Should retrieve plans sorted by vote count", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1000);

    generateOutingPlans.mockResolvedValue(
      JSON.stringify(sampleAIPlans)
    );

    const generatedResponse = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    const plans = generatedResponse.body.plans;

    await Plan.findByIdAndUpdate(plans[0]._id, {
      $push: {
        votes: {
          $each: [
            { user: new mongoose.Types.ObjectId() },
            { user: new mongoose.Types.ObjectId() }
          ]
        }
      }
    });

    await Plan.findByIdAndUpdate(plans[1]._id, {
      $push: {
        votes: {
          user: new mongoose.Types.ObjectId()
        }
      }
    });

    const response = await request(app)
      .get(`/api/plans/${outingId}/results`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.results).toHaveLength(3);
    expect(response.body.results[0].voteCount).toBe(2);
    expect(response.body.results[1].voteCount).toBe(1);
    expect(response.body.results[2].voteCount).toBe(0);
  });

  // TEST 27: Lock a plan
  test("Should allow the outing creator to lock a plan", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    await submitBudget(token, outingId, 1000);

    generateOutingPlans.mockResolvedValue(
      JSON.stringify(sampleAIPlans)
    );

    const generatedResponse = await request(app)
      .post(`/api/plans/${outingId}/generate`)
      .set("Authorization", `Bearer ${token}`);

    const planId = generatedResponse.body.plans[0]._id;

    // Vote for the plan before attempting to lock it
    const voteResponse = await request(app)
      .post(`/api/plans/${planId}/vote`)
      .set("Authorization", `Bearer ${token}`);

    expect(voteResponse.statusCode).toBe(200);
    expect(voteResponse.body.success).toBe(true);
    expect(voteResponse.body.voteCount).toBe(1);

    // Lock the winning plan
    const lockResponse = await request(app)
      .put(`/api/plans/${outingId}/lock/${planId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(lockResponse.statusCode).toBe(200);
    expect(lockResponse.body.success).toBe(true);
    expect(lockResponse.body.lockedPlan.id).toBe(planId);

    const savedOuting = await Outing.findById(outingId);

    expect(savedOuting.status).toBe("locked");
    expect(savedOuting.lockedPlan.toString()).toBe(planId);
  });

  // TEST 28: Create an expense
  test("Should create an expense successfully and convert rupees to paise", async () => {
    const creatorToken = await registerUser(
      "Creator",
      "creator@example.com"
    );

    const friendToken = await registerUser(
      "Friend",
      "friend@example.com"
    );

    const outingResponse = await createTestOuting(creatorToken);
    const outingId = outingResponse.body.outing._id;
    const inviteCode = outingResponse.body.outing.inviteCode;

    await request(app)
      .post("/api/outings/join")
      .set("Authorization", `Bearer ${friendToken}`)
      .send({ inviteCode });

    const creator = await User.findOne({
      email: "creator@example.com"
    });

    const friend = await User.findOne({
      email: "friend@example.com"
    });

    await Outing.findByIdAndUpdate(outingId, {
      status: "locked"
    });

    const response = await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${creatorToken}`)
      .send({
        outingId,
        description: "Group Lunch",
        amount: 900,
        splitAmong: [
          creator._id.toString(),
          friend._id.toString()
        ]
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.expense.description).toBe("Group Lunch");
    expect(response.body.expense.amountPaise).toBe(90000);
  });

  // TEST 29: Prevent expenses before locking
  test("Should reject expense creation before outing is locked", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    const creator = await User.findOne({
      email: "creator@example.com"
    });

    const response = await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${token}`)
      .send({
        outingId,
        description: "Lunch",
        amount: 500,
        splitAmong: [creator._id.toString()]
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Lock an outing plan before adding expenses."
    );
  });

  // TEST 30: Reject invalid expense amount
  test("Should reject invalid expense amounts", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    const creator = await User.findOne({
      email: "creator@example.com"
    });

    await Outing.findByIdAndUpdate(outingId, {
      status: "locked"
    });

    const response = await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${token}`)
      .send({
        outingId,
        description: "Lunch",
        amount: 500.123,
        splitAmong: [creator._id.toString()]
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // TEST 31: Fetch outing expenses
  test("Should retrieve all expenses for an outing", async () => {
    const token = await registerUser("Creator", "creator@example.com");
    const outingId = await createOutingId(token);

    const creator = await User.findOne({
      email: "creator@example.com"
    });

    await Outing.findByIdAndUpdate(outingId, {
      status: "locked"
    });

    await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${token}`)
      .send({
        outingId,
        description: "Group Lunch",
        amount: 900,
        splitAmong: [creator._id.toString()]
      });

    const response = await request(app)
      .get(`/api/expenses/${outingId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(1);
    expect(response.body.expenses[0].description).toBe("Group Lunch");
  });

  // TEST 32: Calculate group settlement
  test("Should calculate the correct settlement between two members", async () => {
    const creatorToken = await registerUser(
      "Creator",
      "creator@example.com"
    );

    const friendToken = await registerUser(
      "Friend",
      "friend@example.com"
    );

    const outingResponse = await createTestOuting(creatorToken);
    const outingId = outingResponse.body.outing._id;
    const inviteCode = outingResponse.body.outing.inviteCode;

    await request(app)
      .post("/api/outings/join")
      .set("Authorization", `Bearer ${friendToken}`)
      .send({ inviteCode });

    const creator = await User.findOne({
      email: "creator@example.com"
    });

    const friend = await User.findOne({
      email: "friend@example.com"
    });

    await Outing.findByIdAndUpdate(outingId, {
      status: "locked"
    });

    // Creator pays ₹900, split equally between both members.
    await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${creatorToken}`)
      .send({
        outingId,
        description: "Group Lunch",
        amount: 900,
        splitAmong: [
          creator._id.toString(),
          friend._id.toString()
        ]
      });

    const response = await request(app)
      .get(`/api/settlements/${outingId}`)
      .set("Authorization", `Bearer ${creatorToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalExpensesPaise).toBe(90000);

    const creatorBalance = response.body.members.find(
      (member) => member.userId.toString() === creator._id.toString()
    );

    const friendBalance = response.body.members.find(
      (member) => member.userId.toString() === friend._id.toString()
    );

    expect(creatorBalance.totalPaidPaise).toBe(90000);
    expect(creatorBalance.totalSharePaise).toBe(45000);
    expect(creatorBalance.netBalancePaise).toBe(45000);

    expect(friendBalance.totalPaidPaise).toBe(0);
    expect(friendBalance.totalSharePaise).toBe(45000);
    expect(friendBalance.netBalancePaise).toBe(-45000);

    expect(response.body.settlements).toHaveLength(1);
    expect(response.body.settlements[0].amountPaise).toBe(45000);
    expect(response.body.settlements[0].from.name).toBe("Friend");
    expect(response.body.settlements[0].to.name).toBe("Creator");
  });

});
