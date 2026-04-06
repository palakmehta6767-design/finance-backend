const User = require("../models/userModel");

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};

// Update user role
exports.updateUserRole = async (req, res) => {
  const { role } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { returnDocument: "after" }
  );

  res.json({ msg: "Role updated", user });
};

// Update user status (active/inactive)
exports.updateUserStatus = async (req, res) => {
  const { status } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    { returnDocument: "after" }
  );

  res.json({ msg: "Status updated", user });
};
