import express from 'express';
import {
  homepageHandlers,
  aboutHandlers,
  admissionHandlers,
  contactHandlers,
  settingsHandlers,
} from '../controllers/singletonController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const registerSingleton = (path, handlers) => {
  router.get(path, handlers.get);
  router.put(path, protectAdmin, handlers.update);
};

registerSingleton('/homepage', homepageHandlers);
registerSingleton('/about', aboutHandlers);
registerSingleton('/admissions', admissionHandlers);
registerSingleton('/contact', contactHandlers);
registerSingleton('/settings', settingsHandlers);

export default router;
