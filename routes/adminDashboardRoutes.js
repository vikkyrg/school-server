import express from 'express';
import { getAdminDashboardStats } from '../controllers/adminDashboardController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/stats', protectAdmin, getAdminDashboardStats);

export default router;
