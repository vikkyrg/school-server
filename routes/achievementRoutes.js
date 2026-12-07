import express from 'express';
import {
  getPublicAchievements,
  getAchievementImage,
} from '../controllers/achievementController.js';

const router = express.Router();

router.get('/', getPublicAchievements);
router.get('/:id/image', getAchievementImage);

export default router;
