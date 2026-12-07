import express from 'express';
import multer from 'multer';
import {
  getAdminDownloads,
  getAdminDownloadById,
  createDownloadFile,
  updateDownloadFile,
  updateDownloadStatus,
  deleteDownloadFile,
} from '../controllers/downloadFileController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 12 * 1024 * 1024, // 12 MB max to stay safely below MongoDB 16MB BSON limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

router.use(protectAdmin);

router.get('/', getAdminDownloads);
router.get('/:id', getAdminDownloadById);
router.post('/', upload.single('file'), createDownloadFile);
router.put('/:id', upload.single('file'), updateDownloadFile);
router.patch('/:id/status', updateDownloadStatus);
router.delete('/:id', deleteDownloadFile);

export default router;
