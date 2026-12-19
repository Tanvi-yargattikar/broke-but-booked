
const express = require("express");
const cors = require("cors");

const app = express();

// Import routes
const authRoutes = require("./routes/authRoutes");
const outingRoutes = require("./routes/outingRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const planRoutes = require("./routes/planRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const settlementRoutes = require("./routes/settlementRoutes");

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/outings", outingRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/settlements", settlementRoutes);


// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "BROKE BUT BOOKED API is running!"
  });
});

module.exports = app;
