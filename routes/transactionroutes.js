import express from "express";
const router = express.Router();
import ctrl from "../controllers/transactionController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import {
  validateTransactionQuery,
  validateTransactionCreate,
  validateTransactionUpdate,
  validateObjectIdParam,
} from "../middleware/validationMiddleware.js";

router.get(
  "/",
  verifyToken,
  authorize("transactions", "read"),
  validateTransactionQuery,
  ctrl.getAll,
);
router.post(
  "/",
  verifyToken,
  authorize("transactions", "create"),
  validateTransactionCreate,
  ctrl.create,
);
router.put(
  "/:id",
  verifyToken,
  authorize("transactions", "update"),
  validateObjectIdParam("id"),
  validateTransactionUpdate,
  ctrl.update,
);
router.delete(
  "/:id",
  verifyToken,
  authorize("transactions", "delete"),
  validateObjectIdParam("id"),
  ctrl.delete,
);

export default router;
