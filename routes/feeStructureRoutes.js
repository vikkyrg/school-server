import express from 'express';
import {
  getPublicFeeStructure,
  getAdminFeeStructure,
  createFeeStructure,
  updateFeeSettings,
  updateFeeStructure,
  updateFeeStatus,
  deleteFeeStructure,
} from '../controllers/feeStructureController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPublicFeeStructure);
router.get('/admin', protectAdmin, getAdminFeeStructure);
router.post('/', protectAdmin, createFeeStructure);
router.put('/settings', protectAdmin, updateFeeSettings);
router.put('/:id', protectAdmin, updateFeeStructure);
router.patch('/:id/status', protectAdmin, updateFeeStatus);
router.delete('/:id', protectAdmin, deleteFeeStructure);

export default router;
