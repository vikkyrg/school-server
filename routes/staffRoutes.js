import express from 'express';
import multer from 'multer';
import {
  getPublicStaff,
  getStaffById,
  getStaffImage,
  getAdminStaff,
  createStaff,
  updateStaff,
  updateStaffStatus,
  deleteStaff,
} from '../controllers/staffController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'), false);
  },
});

const router = express.Router();

// Public
router.get('/staff', getPublicStaff);
router.get('/staff/:id/image', getStaffImage);
router.get('/staff/:id', getStaffById);

// Admin
router.get('/admin/staff', protectAdmin, getAdminStaff);
router.post('/admin/staff', protectAdmin, upload.single('image'), createStaff);
router.put('/admin/staff/:id', protectAdmin, upload.single('image'), updateStaff);
router.patch('/admin/staff/:id/status', protectAdmin, updateStaffStatus);
router.delete('/admin/staff/:id', protectAdmin, deleteStaff);

export default router;
