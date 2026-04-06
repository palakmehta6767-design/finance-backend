import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import { AppError, asyncHandler  } from '../middleware/errorMiddleware.js';

const signToken = (user) => {
  const secret = process.env.JWT_SECRET || process.env.JWT_SECRET_KEY;
  if (!secret) {
    throw new AppError(500, "JWT secret not set");
  }

  return jwt.sign(
    { id: user._id, role: user.role, status: user.status },
    secret,
    { expiresIn: "7d" }
  );
};

const toSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status
});

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError(409, "Email already in use");
  }

  const user = await User.create({ name, email, password, role });
  const token = signToken(user);

  return res.status(201).json({ user: toSafeUser(user), token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new AppError(401, "Invalid credentials");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError(401, "Invalid credentials");
  }

  if (user.status !== "active") {
    throw new AppError(403, "Inactive user");
  }

  const token = signToken(user);
  return res.json({ user: toSafeUser(user), token });
});

export default {
  signup,
  login
};
