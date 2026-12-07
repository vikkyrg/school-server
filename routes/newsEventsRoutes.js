import express from 'express';
import multer from 'multer';
import {
  getPublicNews,
  getPublicNewsById,
  getNewsImage,
  getAdminNews,
  createNews,
  updateNews,
  updateNewsStatus,
  deleteNews,
  getPublicEvents,
  getPublicEventById,
  getEventImage,
  getAdminEvents,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getPublicAnnouncements,
  getAdminAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  updateAnnouncementStatus,
  deleteAnnouncement,
  getPublicCalendar,
  getAdminCalendar,
  createCalendarEvent,
  updateCalendarEvent,
  updateCalendarStatus,
  deleteCalendarEvent,
} from '../controllers/newsEventsController.js';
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

// Public News
router.get('/news', getPublicNews);
router.get('/news/:id/image', getNewsImage);
router.get('/news/:id', getPublicNewsById);

// Admin News
router.get('/admin/news', protectAdmin, getAdminNews);
router.post('/admin/news', protectAdmin, upload.single('image'), createNews);
router.put('/admin/news/:id', protectAdmin, upload.single('image'), updateNews);
router.patch('/admin/news/:id/status', protectAdmin, updateNewsStatus);
router.delete('/admin/news/:id', protectAdmin, deleteNews);

// Public Events
router.get('/events', getPublicEvents);
router.get('/events/:id/image', getEventImage);
router.get('/events/:id', getPublicEventById);

// Admin Events
router.get('/admin/events', protectAdmin, getAdminEvents);
router.post('/admin/events', protectAdmin, upload.single('image'), createEvent);
router.put('/admin/events/:id', protectAdmin, upload.single('image'), updateEvent);
router.patch('/admin/events/:id/status', protectAdmin, updateEventStatus);
router.delete('/admin/events/:id', protectAdmin, deleteEvent);

// Public & Admin Announcements
router.get('/announcements', getPublicAnnouncements);
router.get('/admin/announcements', protectAdmin, getAdminAnnouncements);
router.post('/admin/announcements', protectAdmin, createAnnouncement);
router.put('/admin/announcements/:id', protectAdmin, updateAnnouncement);
router.patch('/admin/announcements/:id/status', protectAdmin, updateAnnouncementStatus);
router.delete('/admin/announcements/:id', protectAdmin, deleteAnnouncement);

// Public & Admin Calendar
router.get('/calendar', getPublicCalendar);
router.get('/admin/calendar', protectAdmin, getAdminCalendar);
router.post('/admin/calendar', protectAdmin, createCalendarEvent);
router.put('/admin/calendar/:id', protectAdmin, updateCalendarEvent);
router.patch('/admin/calendar/:id/status', protectAdmin, updateCalendarStatus);
router.delete('/admin/calendar/:id', protectAdmin, deleteCalendarEvent);

export default router;
