import express from 'express';
import { submitAdmissionEnquiry } from '../controllers/enquiryManagementController.js';

const router = express.Router();
router.post('/', submitAdmissionEnquiry);

export default router;
