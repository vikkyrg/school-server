import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import News from '../models/News.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';
import CalendarEvent from '../models/CalendarEvent.js';
import Admin from '../models/Admin.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function isValidImageBuffer(buffer, mimetype) {
  if (!buffer || buffer.length < 12) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp =
    buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';

  if (mimetype === 'image/jpeg' || mimetype === 'image/jpg') return isJpeg;
  if (mimetype === 'image/png') return isPng;
  if (mimetype === 'image/webp') return isWebp;
  return isJpeg || isPng || isWebp;
}

async function isAdminRequest(req) {
  try {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const admin = await Admin.findById(decoded.id).select('_id isActive');
      return Boolean(admin && admin.isActive);
    }
  } catch {
    return false;
  }
  return false;
}

function formatWithImage(doc, basePath) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const hasImage = Boolean(obj.image?.contentType);
  if (obj.image) delete obj.image.data;
  return {
    ...obj,
    hasImage,
    imageUrl: hasImage ? `${basePath}/${obj._id}/image` : '',
  };
}

const STARTER_NEWS = [
  {
    migrationKey: 'starter-news-1',
    title: 'Students Shine in Academic Excellence',
    shortDescription: 'Celebrating the dedication and outstanding academic efforts of our students.',
    content:
      'Stracey Memorial Education Society continues to encourage academic excellence through quality education, dedicated teaching, and student development. We celebrate the commitment and achievements of our students.',
    category: 'Academic News',
    author: 'School Administration',
    displayOrder: 1,
    isActive: false,
    publishedDate: null,
  },
  {
    migrationKey: 'starter-news-2',
    title: 'School Celebrates Student Achievements',
    shortDescription: 'Recognizing the talents, hard work, and accomplishments of our students.',
    content:
      'Our institution believes in recognizing student achievements in academics, extracurricular activities, and personal development. We encourage every student to pursue their goals with confidence.',
    category: 'School News',
    author: 'School Administration',
    displayOrder: 2,
    isActive: false,
    publishedDate: null,
  },
  {
    migrationKey: 'starter-news-3',
    title: 'Promoting Quality Education and Holistic Development',
    shortDescription: 'Building knowledge, confidence, creativity, and strong values among students.',
    content:
      'Stracey Memorial focuses on providing a supportive learning environment that encourages curiosity, character development, teamwork, and lifelong learning.',
    category: 'General News',
    author: 'School Administration',
    displayOrder: 3,
    isActive: false,
    publishedDate: null,
  },
];

const STARTER_EVENTS = [
  {
    migrationKey: 'starter-event-1',
    title: 'Annual Day Celebration',
    description: 'A celebration of student talent, creativity, cultural performances, and achievements.',
    venue: 'School Campus',
    displayOrder: 1,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-event-2',
    title: 'Sports Day Celebration',
    description: 'Encouraging teamwork, physical fitness, discipline, and sportsmanship through various sporting activities.',
    venue: 'School Sports Ground',
    displayOrder: 2,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-event-3',
    title: 'Cultural Festival',
    description: 'A platform for students to showcase their talents through music, dance, art, and cultural performances.',
    venue: 'School Auditorium',
    displayOrder: 3,
    isActive: false,
    eventDate: null,
  },
];

const STARTER_ANNOUNCEMENTS = [
  {
    migrationKey: 'starter-announcement-1',
    title: 'Admission Enquiries Open',
    description: 'Parents and guardians can contact the admissions office for information about available academic programmes and admission procedures.',
    category: 'Admissions',
    isImportant: true,
    displayOrder: 1,
    isActive: false,
    announcementDate: null,
  },
  {
    migrationKey: 'starter-announcement-2',
    title: 'Important Academic Updates',
    description: 'Please contact the school administration for the latest academic schedules, examination information, and student-related updates.',
    category: 'Examination',
    isImportant: false,
    displayOrder: 2,
    isActive: false,
    announcementDate: null,
  },
  {
    migrationKey: 'starter-announcement-3',
    title: 'School Notices and Updates',
    description: 'Important school-related notices and general information will be shared through the official announcements section.',
    category: 'General Notice',
    isImportant: false,
    displayOrder: 3,
    isActive: false,
    announcementDate: null,
  },
];

const STARTER_CALENDAR = [
  {
    migrationKey: 'starter-calendar-1',
    title: 'Academic Activities',
    description: 'Important academic activities and school-related learning programmes.',
    category: 'Academic',
    displayOrder: 1,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-calendar-2',
    title: 'Examination Schedule',
    description: 'Examination-related dates and academic assessment activities.',
    category: 'Examination',
    displayOrder: 2,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-calendar-3',
    title: 'Cultural and Sports Activities',
    description: 'Cultural programmes, sports activities, and student participation events.',
    category: 'Cultural',
    displayOrder: 3,
    isActive: false,
    eventDate: null,
  },
];

let seededOnce = false;
async function ensureStarterNewsEvents() {
  if (seededOnce) return;
  for (const item of STARTER_NEWS) {
    if (!(await News.exists({ migrationKey: item.migrationKey }))) await News.create(item);
  }
  for (const item of STARTER_EVENTS) {
    if (!(await Event.exists({ migrationKey: item.migrationKey }))) await Event.create(item);
  }
  for (const item of STARTER_ANNOUNCEMENTS) {
    if (!(await Announcement.exists({ migrationKey: item.migrationKey }))) await Announcement.create(item);
  }
  for (const item of STARTER_CALENDAR) {
    if (!(await CalendarEvent.exists({ migrationKey: item.migrationKey }))) await CalendarEvent.create(item);
  }
  seededOnce = true;
}

// ==================== NEWS ====================

export const getPublicNews = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const items = await News.find({ isActive: true })
      .select('-image.data')
      .sort({ displayOrder: 1, publishedDate: -1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: items.map((d) => formatWithImage(d, '/api/news')) });
  } catch (error) {
    next(error);
  }
};

export const getPublicNewsById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('News article not found'));
    }
    const doc = await News.findById(req.params.id).select('-image.data').lean();
    if (!doc || (!doc.isActive && !(await isAdminRequest(req)))) {
      res.status(404);
      return next(new Error('News article not found'));
    }
    res.json({ success: true, data: formatWithImage(doc, '/api/news') });
  } catch (error) {
    next(error);
  }
};

export const getNewsImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    const doc = await News.findById(req.params.id).select('image isActive updatedAt');
    if (!doc || !doc.image?.data) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    if (!doc.isActive && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    res.set({
      'Content-Type': doc.image.contentType || 'image/jpeg',
      'Content-Length': doc.image.data.length,
      'Cache-Control': 'public, max-age=86400',
    });
    res.send(doc.image.data);
  } catch (error) {
    next(error);
  }
};

export const getAdminNews = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const items = await News.find()
      .select('-image.data')
      .sort({ displayOrder: 1, publishedDate: -1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: items.map((d) => formatWithImage(d, '/api/news')) });
  } catch (error) {
    next(error);
  }
};

export const createNews = async (req, res, next) => {
  try {
    const {
      title,
      shortDescription,
      content,
      author = '',
      publishedDate,
      displayOrder = 1,
      isActive = 'true',
    } = req.body;

    if (!title?.trim() || !shortDescription?.trim() || !content?.trim()) {
      res.status(400);
      return next(new Error('Title, short description, and content are required'));
    }

    let image = { data: null, contentType: '', filename: '' };
    if (req.file) {
      if (!ALLOWED_MIME_TYPES.has(req.file.mimetype) || !isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid image file. Only JPG, JPEG, PNG, and WEBP are allowed.'));
      }
      image = {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      };
    }

    const doc = await News.create({
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      content: content.trim(),
      author: author.trim(),
      publishedDate: publishedDate ? new Date(publishedDate) : new Date(),
      image,
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({ success: true, data: formatWithImage(doc, '/api/news') });
  } catch (error) {
    next(error);
  }
};

export const updateNews = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('News article not found'));
    }
    const doc = await News.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('News article not found'));
    }

    const { title, shortDescription, content, author, publishedDate, displayOrder, isActive } = req.body;
    if (title !== undefined) doc.title = title.trim();
    if (shortDescription !== undefined) doc.shortDescription = shortDescription.trim();
    if (content !== undefined) doc.content = content.trim();
    if (author !== undefined) doc.author = author.trim();
    if (publishedDate !== undefined) doc.publishedDate = publishedDate ? new Date(publishedDate) : doc.publishedDate;
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) doc.isActive = isActive === true || isActive === 'true';

    if (req.file) {
      if (!ALLOWED_MIME_TYPES.has(req.file.mimetype) || !isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid image file. Only JPG, JPEG, PNG, and WEBP are allowed.'));
      }
      doc.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      };
    }

    await doc.save();
    res.json({ success: true, data: formatWithImage(doc, '/api/news') });
  } catch (error) {
    next(error);
  }
};

export const updateNewsStatus = async (req, res, next) => {
  try {
    const doc = await News.findById(req.params.id).select('-image.data');
    if (!doc) {
      res.status(404);
      return next(new Error('News article not found'));
    }
    doc.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !doc.isActive;
    await doc.save();
    res.json({ success: true, data: formatWithImage(doc, '/api/news') });
  } catch (error) {
    next(error);
  }
};

export const deleteNews = async (req, res, next) => {
  try {
    const doc = await News.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('News article not found'));
    }
    res.json({ success: true, message: 'News article deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== EVENTS ====================

export const getPublicEvents = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const items = await Event.find({ isActive: true, eventDate: { $ne: null } })
      .select('-image.data')
      .sort({ displayOrder: 1, eventDate: 1 })
      .lean();
    res.json({ success: true, data: items.map((d) => formatWithImage(d, '/api/events')) });
  } catch (error) {
    next(error);
  }
};

export const getPublicEventById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    const doc = await Event.findById(req.params.id).select('-image.data').lean();
    if (!doc || (!doc.isActive && !(await isAdminRequest(req)))) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    res.json({ success: true, data: formatWithImage(doc, '/api/events') });
  } catch (error) {
    next(error);
  }
};

export const getEventImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    const doc = await Event.findById(req.params.id).select('image isActive updatedAt');
    if (!doc || !doc.image?.data) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    if (!doc.isActive && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    res.set({
      'Content-Type': doc.image.contentType || 'image/jpeg',
      'Content-Length': doc.image.data.length,
      'Cache-Control': 'public, max-age=86400',
    });
    res.send(doc.image.data);
  } catch (error) {
    next(error);
  }
};

export const getAdminEvents = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const items = await Event.find()
      .select('-image.data')
      .sort({ displayOrder: 1, eventDate: -1 })
      .lean();
    res.json({ success: true, data: items.map((d) => formatWithImage(d, '/api/events')) });
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      eventDate,
      startTime = '',
      endTime = '',
      venue = '',
      displayOrder = 1,
      isActive = 'true',
    } = req.body;

    if (!title?.trim() || !description?.trim() || !eventDate) {
      res.status(400);
      return next(new Error('Event title, description, and event date are required'));
    }

    let image = { data: null, contentType: '', filename: '' };
    if (req.file) {
      if (!ALLOWED_MIME_TYPES.has(req.file.mimetype) || !isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid image file. Only JPG, JPEG, PNG, and WEBP are allowed.'));
      }
      image = {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      };
    }

    const doc = await Event.create({
      title: title.trim(),
      description: description.trim(),
      eventDate: new Date(eventDate),
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      venue: venue.trim(),
      image,
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({ success: true, data: formatWithImage(doc, '/api/events') });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const doc = await Event.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    const { title, description, eventDate, startTime, endTime, venue, displayOrder, isActive } = req.body;
    if (title !== undefined) doc.title = title.trim();
    if (description !== undefined) doc.description = description.trim();
    if (eventDate !== undefined) doc.eventDate = new Date(eventDate);
    if (startTime !== undefined) doc.startTime = startTime.trim();
    if (endTime !== undefined) doc.endTime = endTime.trim();
    if (venue !== undefined) doc.venue = venue.trim();
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) doc.isActive = isActive === true || isActive === 'true';

    if (req.file) {
      if (!ALLOWED_MIME_TYPES.has(req.file.mimetype) || !isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid image file. Only JPG, JPEG, PNG, and WEBP are allowed.'));
      }
      doc.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      };
    }

    await doc.save();
    res.json({ success: true, data: formatWithImage(doc, '/api/events') });
  } catch (error) {
    next(error);
  }
};

export const updateEventStatus = async (req, res, next) => {
  try {
    const doc = await Event.findById(req.params.id).select('-image.data');
    if (!doc) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    doc.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !doc.isActive;
    await doc.save();
    res.json({ success: true, data: formatWithImage(doc, '/api/events') });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const doc = await Event.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== ANNOUNCEMENTS ====================

export const getPublicAnnouncements = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const now = new Date();
    const items = await Announcement.find({
      isActive: true,
      $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
    })
      .sort({ isImportant: -1, displayOrder: 1, announcementDate: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const getAdminAnnouncements = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const items = await Announcement.find()
      .sort({ displayOrder: 1, announcementDate: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category = 'General Notice',
      announcementDate,
      expiryDate,
      isImportant = false,
      displayOrder = 1,
      isActive = true,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !announcementDate) {
      res.status(400);
      return next(new Error('Title, description, and announcement date are required'));
    }

    const doc = await Announcement.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      announcementDate: new Date(announcementDate),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      isImportant: Boolean(isImportant),
      displayOrder: Number(displayOrder) || 1,
      isActive: Boolean(isActive),
    });

    res.status(201).json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateAnnouncement = async (req, res, next) => {
  try {
    const doc = await Announcement.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Announcement not found'));
    }
    const { title, description, category, announcementDate, expiryDate, isImportant, displayOrder, isActive } = req.body;
    if (title !== undefined) doc.title = title.trim();
    if (description !== undefined) doc.description = description.trim();
    if (category !== undefined) doc.category = category.trim();
    if (announcementDate !== undefined) doc.announcementDate = new Date(announcementDate);
    if (expiryDate !== undefined) doc.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (isImportant !== undefined) doc.isImportant = Boolean(isImportant);
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) doc.isActive = Boolean(isActive);

    await doc.save();
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateAnnouncementStatus = async (req, res, next) => {
  try {
    const doc = await Announcement.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Announcement not found'));
    }
    doc.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !doc.isActive;
    await doc.save();
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const deleteAnnouncement = async (req, res, next) => {
  try {
    const doc = await Announcement.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Announcement not found'));
    }
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== CALENDAR ====================

export const getPublicCalendar = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const { month, year } = req.query;
    const filter = { isActive: true, eventDate: { $ne: null } };

    if (month && year) {
      const m = parseInt(month, 10) - 1;
      const y = parseInt(year, 10);
      const start = new Date(y, m, 1);
      const end = new Date(y, m + 1, 0, 23, 59, 59, 999);
      filter.eventDate = { $gte: start, $lte: end };
    }

    const items = await CalendarEvent.find(filter)
      .sort({ eventDate: 1, displayOrder: 1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const getAdminCalendar = async (req, res, next) => {
  try {
    await ensureStarterNewsEvents();
    const items = await CalendarEvent.find()
      .sort({ eventDate: 1, displayOrder: 1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const createCalendarEvent = async (req, res, next) => {
  try {
    const {
      title,
      description = '',
      eventDate,
      endDate,
      category = 'Academic',
      venue = '',
      displayOrder = 1,
      isActive = true,
    } = req.body;

    if (!title?.trim() || !eventDate) {
      res.status(400);
      return next(new Error('Event title and event date are required'));
    }

    const doc = await CalendarEvent.create({
      title: title.trim(),
      description: description.trim(),
      eventDate: new Date(eventDate),
      endDate: endDate ? new Date(endDate) : null,
      category: category.trim(),
      venue: venue.trim(),
      displayOrder: Number(displayOrder) || 1,
      isActive: Boolean(isActive),
    });

    res.status(201).json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateCalendarEvent = async (req, res, next) => {
  try {
    const doc = await CalendarEvent.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Calendar event not found'));
    }
    const { title, description, eventDate, endDate, category, venue, displayOrder, isActive } = req.body;
    if (title !== undefined) doc.title = title.trim();
    if (description !== undefined) doc.description = description.trim();
    if (eventDate !== undefined) doc.eventDate = new Date(eventDate);
    if (endDate !== undefined) doc.endDate = endDate ? new Date(endDate) : null;
    if (category !== undefined) doc.category = category.trim();
    if (venue !== undefined) doc.venue = venue.trim();
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) doc.isActive = Boolean(isActive);

    await doc.save();
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateCalendarStatus = async (req, res, next) => {
  try {
    const doc = await CalendarEvent.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Calendar event not found'));
    }
    doc.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !doc.isActive;
    await doc.save();
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const deleteCalendarEvent = async (req, res, next) => {
  try {
    const doc = await CalendarEvent.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Calendar event not found'));
    }
    res.json({ success: true, message: 'Calendar event deleted' });
  } catch (error) {
    next(error);
  }
};
