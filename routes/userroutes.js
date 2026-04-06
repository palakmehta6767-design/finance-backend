const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { ROLES } = require("../config/roles");
const {
  validateObjectIdParam,
  validateUserRoleUpdate,
  validateUserStatusUpdate
} = require("../middleware/validationMiddleware");
const { AppError, asyncHandler } = require("../middleware/errorMiddleware");
const User = require("../models/userModel");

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

module.exports = router;
