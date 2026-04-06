const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authroutes");
const transactionRoutes = require("./routes/transactionroutes");
const dashboardRoutes = require("./routes/dashboardroutes");
const userRoutes = require("./routes/userroutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");
const { apiLimiter, authLimiter } = require("./middleware/rateLimitMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Test route
app.get("/", (req, res) => {
  res.send("API Running...");
});

// Routes
app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
