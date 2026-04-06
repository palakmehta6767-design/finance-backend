const router = require("express").Router();
const ctrl = require("../controllers/dashboardController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.get("/", verifyToken, authorize("dashboard", "read"), ctrl.getDashboard);

module.exports = router;
