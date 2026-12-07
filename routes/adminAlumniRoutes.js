import express from 'express';
import multer from 'multer';
import {
  getAdminAlumni,
  getAdminAlumniById,
  createAlumni,
  updateAlumni,
  updateAlumniStatus,
  deleteAlumni,
} from '../controllers/alumniController.js';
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

router.get('/', getAdminAlumni);
router.get('/:id', getAdminAlumniById);
router.post('/', upload.single('image'), createAlumni);
router.put('/:id', upload.single('image'), updateAlumni);
router.patch('/:id/status', updateAlumniStatus);
router.delete('/:id', deleteAlumni);

export default router;
