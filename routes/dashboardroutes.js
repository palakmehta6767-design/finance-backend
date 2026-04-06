import express from 'express';
const router = express.Router();
import ctrl from '../controllers/dashboardController.js';
import { verifyToken  } from '../middleware/authMiddleware.js';
import { authorize  } from '../middleware/roleMiddleware.js';

router.get("/", verifyToken, authorize("dashboard", "read"), ctrl.getDashboard);

export default router;;
