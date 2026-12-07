import express from 'express';
import multer from 'multer';
import {
  getAdminAchievements,
  getAdminAchievementById,
  createAchievement,
  updateAchievement,
  updateAchievementStatus,
  deleteAchievement,
} from '../controllers/achievementController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'), false);
    }
  },
});

router.use(protectAdmin);

router.get('/', getAdminAchievements);
router.get('/:id', getAdminAchievementById);
router.post('/', upload.single('image'), createAchievement);
router.put('/:id', upload.single('image'), updateAchievement);
router.patch('/:id/status', updateAchievementStatus);
router.delete('/:id', deleteAchievement);

export default router;
