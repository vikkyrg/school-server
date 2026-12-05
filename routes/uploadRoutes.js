import express from 'express';
import { uploadImage, removeImage } from '../controllers/uploadController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', protectAdmin, upload.single('image'), uploadImage);
router.delete('/', protectAdmin, removeImage);

export default router;
