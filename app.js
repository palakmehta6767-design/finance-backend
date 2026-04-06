import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authroutes.js';
import transactionRoutes from './routes/transactionroutes.js';
import dashboardRoutes from './routes/dashboardroutes.js';
import userRoutes from './routes/userroutes.js';
import { notFoundHandler, errorHandler  } from './middleware/errorMiddleware.js';
import { apiLimiter, authLimiter  } from './middleware/rateLimitMiddleware.js';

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

export default app;;
