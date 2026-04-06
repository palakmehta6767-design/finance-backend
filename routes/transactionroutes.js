const router = require("express").Router();
const ctrl = require("../controllers/transactionController");
const { verifyToken } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateTransactionQuery,
  validateTransactionCreate,
  validateTransactionUpdate,
  validateObjectIdParam
} = require("../middleware/validationMiddleware");

router.get("/", verifyToken, authorize("transactions", "read"), validateTransactionQuery, ctrl.getAll);
router.post("/", verifyToken, authorize("transactions", "create"), validateTransactionCreate, ctrl.create);
router.put(
  "/:id",
  verifyToken,
  authorize("transactions", "update"),
  validateObjectIdParam("id"),
  validateTransactionUpdate,
  ctrl.update
);
router.delete(
  "/:id",
  verifyToken,
  authorize("transactions", "delete"),
  validateObjectIdParam("id"),
  ctrl.delete
);

module.exports = router;
