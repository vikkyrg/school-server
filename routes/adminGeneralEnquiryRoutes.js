import express from 'express';
import {
  getAdminGeneralEnquiries,
  getAdminGeneralEnquiryById,
  updateGeneralEnquiryStatus,
  deleteGeneralEnquiry,
} from '../controllers/enquiryManagementController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protectAdmin);

router.get('/', getAdminGeneralEnquiries);
router.get('/:id', getAdminGeneralEnquiryById);
router.patch('/:id/status', updateGeneralEnquiryStatus);
router.delete('/:id', deleteGeneralEnquiry);

export default router;
