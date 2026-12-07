import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Achievement, { ACHIEVEMENT_CATEGORIES } from '../models/Achievement.js';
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

const STARTER_ACHIEVEMENTS = [
  // Academic (3)
  {
    migrationKey: 'starter-academic-1',
    title: 'Outstanding Academic Performance',
    description:
      "Celebrating students' dedication, consistent academic performance, and commitment to excellence in their examinations.",
    category: 'academic',
    displayOrder: 1,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-academic-2',
    title: 'Science and Mathematics Excellence',
    description:
      "Recognizing students' interest and achievements in science exhibitions, mathematics activities, and academic competitions.",
    category: 'academic',
    displayOrder: 2,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-academic-3',
    title: 'Academic Merit and Excellence Awards',
    description:
      "Highlighting students' academic achievements, subject knowledge, and dedication to educational excellence.",
    category: 'academic',
    displayOrder: 3,
    isActive: false,
    eventDate: null,
  },
  // Cultural (3)
  {
    migrationKey: 'starter-cultural-1',
    title: 'Traditional Dance Competition',
    description:
      "Celebrating students' cultural talents and traditional dance performances at school and inter-school cultural events.",
    category: 'cultural',
    displayOrder: 1,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-cultural-2',
    title: 'Inter-School Cultural Festival',
    description:
      "Showcasing students' creativity, teamwork, and participation in cultural festivals and competitions.",
    category: 'cultural',
    displayOrder: 2,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-cultural-3',
    title: 'Music and Performing Arts',
    description:
      "Recognizing students' talents in music, singing, stage performances, and other cultural activities.",
    category: 'cultural',
    displayOrder: 3,
    isActive: false,
    eventDate: null,
  },
  // Sports (3)
  {
    migrationKey: 'starter-sports-1',
    title: 'Athletics Championship',
    description:
      "Highlighting students' participation, dedication, and accomplishments in track and field competitions.",
    category: 'sports',
    displayOrder: 1,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-sports-2',
    title: 'Inter-School Volleyball Tournament',
    description:
      'Showcasing teamwork, sportsmanship, and participation in inter-school volleyball competitions.',
    category: 'sports',
    displayOrder: 2,
    isActive: false,
    eventDate: null,
  },
  {
    migrationKey: 'starter-sports-3',
    title: 'Cricket Tournament Achievement',
    description:
      "Celebrating students' teamwork, sporting spirit, and participation in cricket tournaments.",
    category: 'sports',
    displayOrder: 3,
    isActive: false,
    eventDate: null,
  },
];

let seededOnce = false;
async function ensureStarterAchievements() {
  if (seededOnce) return;
  for (const item of STARTER_ACHIEVEMENTS) {
    const exists = await Achievement.exists({ migrationKey: item.migrationKey });
    if (!exists) {
      await Achievement.create(item);
    }
  }
  seededOnce = true;
}

function formatAchievement(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const hasImage = Boolean(obj.image?.contentType);
  if (obj.image) {
    delete obj.image.data;
  }
  return {
    ...obj,
    hasImage,
    imageUrl: hasImage ? `/api/achievements/${obj._id}/image` : '',
  };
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

// @desc    Get active achievements for public website (filtered by category)
// @route   GET /api/achievements?category=academic|cultural|sports
// @access  Public
export const getPublicAchievements = async (req, res, next) => {
  try {
    await ensureStarterAchievements();
    const { category } = req.query;
    const filter = { isActive: true, 'image.data': { $ne: null } };

    if (category) {
      const normalized = String(category).toLowerCase().trim();
      if (!ACHIEVEMENT_CATEGORIES.includes(normalized)) {
        res.status(400);
        return next(new Error('Invalid category. Must be academic, cultural, or sports'));
      }
      filter.category = normalized;
    }

    const items = await Achievement.find(filter)
      .select('-image.data')
      .sort({ displayOrder: 1, eventDate: -1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: items.map(formatAchievement),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stream achievement image bytes from MongoDB
// @route   GET /api/achievements/:id/image
// @access  Public (active) / Admin
export const getAchievementImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Achievement image not found'));
    }

    const doc = await Achievement.findById(req.params.id).select('image isActive updatedAt');
    if (!doc || !doc.image?.data) {
      res.status(404);
      return next(new Error('Achievement image not found'));
    }

    if (!doc.isActive && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Achievement image not found'));
    }

    res.set({
      'Content-Type': doc.image.contentType || 'image/jpeg',
      'Content-Length': doc.image.data.length,
      'Cache-Control': 'public, max-age=86400',
      'Last-Modified': doc.updatedAt ? new Date(doc.updatedAt).toUTCString() : undefined,
    });

    res.send(doc.image.data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all achievements for admin (optionally filtered by category)
// @route   GET /api/admin/achievements
// @access  Private/Admin
export const getAdminAchievements = async (req, res, next) => {
  try {
    await ensureStarterAchievements();
    const { category } = req.query;
    const filter = {};

    if (category) {
      const normalized = String(category).toLowerCase().trim();
      if (ACHIEVEMENT_CATEGORIES.includes(normalized)) {
        filter.category = normalized;
      }
    }

    const items = await Achievement.find(filter)
      .select('-image.data')
      .sort({ displayOrder: 1, eventDate: -1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: items.map(formatAchievement),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single achievement for admin
// @route   GET /api/admin/achievements/:id
// @access  Private/Admin
export const getAdminAchievementById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    const doc = await Achievement.findById(req.params.id).select('-image.data').lean();
    if (!doc) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    res.json({
      success: true,
      data: formatAchievement(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new achievement with raw Buffer image in MongoDB
// @route   POST /api/admin/achievements
// @access  Private/Admin
export const createAchievement = async (req, res, next) => {
  try {
    const { title, category, eventDate, description, displayOrder = 1, isActive = 'true' } =
      req.body;

    if (!title?.trim() || !category?.trim() || !eventDate || !description?.trim()) {
      res.status(400);
      return next(new Error('Title, category, event date, and description are required'));
    }

    const normalizedCategory = category.toLowerCase().trim();
    if (!ACHIEVEMENT_CATEGORIES.includes(normalizedCategory)) {
      res.status(400);
      return next(new Error('Category must be academic, cultural, or sports'));
    }

    if (!req.file) {
      res.status(400);
      return next(new Error('Achievement image is required'));
    }

    if (!ALLOWED_MIME_TYPES.has(req.file.mimetype)) {
      res.status(400);
      return next(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'));
    }

    if (!isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
      res.status(400);
      return next(new Error('Invalid or corrupted image file content'));
    }

    const doc = await Achievement.create({
      title: title.trim(),
      category: normalizedCategory,
      eventDate: new Date(eventDate),
      description: description.trim(),
      image: {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      },
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({
      success: true,
      message: 'Achievement created successfully',
      data: formatAchievement(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an achievement (preserves existing image if none uploaded)
// @route   PUT /api/admin/achievements/:id
// @access  Private/Admin
export const updateAchievement = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    const doc = await Achievement.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    const { title, category, eventDate, description, displayOrder, isActive } = req.body;

    if (title !== undefined) doc.title = title.trim();
    if (category !== undefined) {
      const normalized = category.toLowerCase().trim();
      if (!ACHIEVEMENT_CATEGORIES.includes(normalized)) {
        res.status(400);
        return next(new Error('Category must be academic, cultural, or sports'));
      }
      doc.category = normalized;
    }
    if (eventDate !== undefined) doc.eventDate = eventDate ? new Date(eventDate) : null;
    if (description !== undefined) doc.description = description.trim();
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) {
      const nextActive = isActive === true || isActive === 'true';
      if (nextActive && !doc.image?.data && !req.file) {
        res.status(400);
        return next(new Error('Please upload an achievement image before publishing.'));
      }
      doc.isActive = nextActive;
    }

    if (req.file) {
      if (!ALLOWED_MIME_TYPES.has(req.file.mimetype)) {
        res.status(400);
        return next(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'));
      }
      if (!isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid or corrupted image file content'));
      }
      doc.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      };
    }

    await doc.save();

    res.json({
      success: true,
      message: 'Achievement updated successfully',
      data: formatAchievement(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle or set achievement active status
// @route   PATCH /api/admin/achievements/:id/status
// @access  Private/Admin
export const updateAchievementStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    const doc = await Achievement.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    const { isActive } = req.body;
    const nextActive =
      isActive !== undefined ? isActive === true || isActive === 'true' : !doc.isActive;

    if (nextActive && !doc.image?.data) {
      res.status(400);
      return next(new Error('Please upload an achievement image before publishing.'));
    }

    doc.isActive = nextActive;

    await doc.save();

    res.json({
      success: true,
      message: `Achievement ${doc.isActive ? 'activated' : 'deactivated'} successfully`,
      data: formatAchievement(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an achievement
// @route   DELETE /api/admin/achievements/:id
// @access  Private/Admin
export const deleteAchievement = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    const doc = await Achievement.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Achievement not found'));
    }

    res.json({
      success: true,
      message: 'Achievement deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
