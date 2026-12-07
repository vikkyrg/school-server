import express from 'express';
import {
  getPublicDownloads,
  serveDownloadFile,
} from '../controllers/downloadFileController.js';

const router = express.Router();

router.get('/', getPublicDownloads);
router.get('/:id/file', serveDownloadFile);

export default router;
