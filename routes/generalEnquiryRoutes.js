import express from 'express';
import { submitGeneralEnquiry } from '../controllers/enquiryManagementController.js';

const router = express.Router();
router.post('/', submitGeneralEnquiry);

export default router;
