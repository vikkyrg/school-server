import express from 'express';
import {
  getPublicEligibilityItems,
  getAdminEligibilityItems,
  createEligibilityItem,
  updateEligibilityItem,
  updateEligibilityStatus,
  deleteEligibilityItem,
} from '../controllers/admissionEligibilityController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPublicEligibilityItems);
router.get('/admin', protectAdmin, getAdminEligibilityItems);
router.post('/', protectAdmin, createEligibilityItem);
router.put('/:id', protectAdmin, updateEligibilityItem);
router.patch('/:id/status', protectAdmin, updateEligibilityStatus);
router.delete('/:id', protectAdmin, deleteEligibilityItem);

export default router;
