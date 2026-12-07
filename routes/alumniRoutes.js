import express from 'express';
import { getPublicAlumni, getAlumniImage } from '../controllers/alumniController.js';

const router = express.Router();

router.get('/', getPublicAlumni);
router.get('/:id/image', getAlumniImage);

export default router;
