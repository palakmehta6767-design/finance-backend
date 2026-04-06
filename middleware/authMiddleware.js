const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const { AppError } = require("./errorMiddleware");

const extractToken = (authorizationHeader = "") => {
  const header = String(authorizationHeader).trim();
  if (!header) return null;

  if (header.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }

  return header;
};

exports.verifyToken = async (req, res, next) => {
  const token = extractToken(req.headers.authorization);

  if (!token) {
    return next(new AppError(401, "Authorization token is required"));
  }

  const secret = process.env.JWT_SECRET || process.env.JWT_SECRET_KEY;
  if (!secret) {
    return next(new AppError(500, "JWT secret not set"));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(new AppError(401, "Token expired"));
    }
    return next(new AppError(401, "Invalid token"));
  }

  if (!decoded?.id) {
    return next(new AppError(401, "Invalid token payload"));
  }

  try {
    const user = await User.findById(decoded.id).select("_id role status");
    if (!user) {
      return next(new AppError(401, "User no longer exists"));
    }

    if (user.status !== "active") {
      return next(new AppError(403, "Inactive user"));
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      status: user.status
    };

    return next();
  } catch (err) {
    return next(err);
  }
};
