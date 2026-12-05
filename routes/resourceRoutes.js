import express from 'express';
import {
  academicHandlers,
  facultyHandlers,
  galleryHandlers,
  galleryCategoryHandlers,
  eventHandlers,
  announcementHandlers,
  enquiryHandlers,
} from '../controllers/collectionController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const registerCrud = (path, handlers, { publicCreate = false, protectRead = false } = {}) => {
  if (protectRead) {
    router.get(path, protectAdmin, handlers.getAll);
    router.get(`${path}/:id`, protectAdmin, handlers.getOne);
  } else {
    router.get(path, handlers.getAll);
    router.get(`${path}/:id`, handlers.getOne);
  }

  if (publicCreate) {
    router.post(path, handlers.create);
  } else {
    router.post(path, protectAdmin, handlers.create);
  }

  router.put(`${path}/:id`, protectAdmin, handlers.update);
  router.delete(`${path}/:id`, protectAdmin, handlers.remove);
};

registerCrud('/academics', academicHandlers);
registerCrud('/faculty', facultyHandlers);
registerCrud('/gallery', galleryHandlers);
registerCrud('/gallery-categories', galleryCategoryHandlers);
registerCrud('/events', eventHandlers);
registerCrud('/announcements', announcementHandlers);
registerCrud('/enquiries', enquiryHandlers, { publicCreate: true, protectRead: true });

export default router;
