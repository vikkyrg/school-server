import express from 'express';
import multer from 'multer';
import {
  createGalleryItems,
  getGalleryItems,
  getGalleryItemById,
  getGalleryImage,
  updateGalleryItem,
  updateGalleryStatus,
  deleteGalleryItem,
} from '../controllers/galleryController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max per image to stay well below MongoDB 16MB BSON limit
    files: 20,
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

const galleryUpload = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 20 },
]);

router.get('/', getGalleryItems);
router.post('/', protectAdmin, galleryUpload, createGalleryItems);
router.get('/:id/image', getGalleryImage);
router.get('/:id', getGalleryItemById);
router.put('/:id', protectAdmin, galleryUpload, updateGalleryItem);
router.patch('/:id/status', protectAdmin, updateGalleryStatus);
router.delete('/:id', protectAdmin, deleteGalleryItem);

export default router;
