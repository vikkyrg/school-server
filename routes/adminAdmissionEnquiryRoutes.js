import express from 'express';
import {
  getAdminAdmissionEnquiries,
  getAdminAdmissionEnquiryById,
  updateAdmissionEnquiryStatus,
  deleteAdmissionEnquiry,
} from '../controllers/enquiryManagementController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protectAdmin);

router.get('/', getAdminAdmissionEnquiries);
router.get('/:id', getAdminAdmissionEnquiryById);
router.patch('/:id/status', updateAdmissionEnquiryStatus);
router.delete('/:id', deleteAdmissionEnquiry);

export default router;
