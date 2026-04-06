import express from 'express';
const router = express.Router();
import { verifyToken  } from '../middleware/authMiddleware.js';
import { authorize  } from '../middleware/roleMiddleware.js';
import { ROLES  } from '../config/roles.js';
import { validateObjectIdParam,
  validateUserRoleUpdate,
  validateUserStatusUpdate
 } from '../middleware/validationMiddleware.js';
import { AppError, asyncHandler  } from '../middleware/errorMiddleware.js';
import User from '../models/userModel.js';

// Get all users (admin only)
router.get(
  "/",
  verifyToken,
  authorize("users", "read"),
  asyncHandler(async (req, res) => {
    const users = await User.find().select("-password");
    res.json(users);
  })
);

// Update user role
router.patch(
  "/:id/role",
  verifyToken,
  authorize("users", "updateRole"),
  validateObjectIdParam("id"),
  validateUserRoleUpdate,
  asyncHandler(async (req, res) => {
    const { role } = req.body;

    if (req.params.id === req.user.id && role !== ROLES.ADMIN) {
      throw new AppError(400, "You cannot remove your own admin role");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!user) throw new AppError(404, "User not found");

    res.json(user);
  })
);

// Update user status (active/inactive)
router.patch(
  "/:id/status",
  verifyToken,
  authorize("users", "updateStatus"),
  validateObjectIdParam("id"),
  validateUserStatusUpdate,
  asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (req.params.id === req.user.id && status === "inactive") {
      throw new AppError(400, "You cannot deactivate your own account");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!user) throw new AppError(404, "User not found");

    res.json(user);
  })
);

export default router;;
