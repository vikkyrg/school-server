import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Alumni from '../models/Alumni.js';
import Admin from '../models/Admin.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

const STARTER_ALUMNI = [
  {
    migrationKey: 'starter-alumni-1',
    name: 'Mr. N.A. Haris',
    qualification: 'Stracey High School Alumnus',
    profession: 'Public Leadership & Governance',
    description:
      'Prominent public leader and legislator from Bengaluru, contributing extensively to civil welfare and educational support.',
    displayOrder: 1,
    isActive: false,
  },
  {
    migrationKey: 'starter-alumni-2',
    name: "Dr. Sheila D'Souza",
    qualification: 'PUC Science Stream',
    profession: 'Medicine & Healthcare',
    description:
      'Consultant physician in Bengaluru actively supporting health check camps and student medical guidance.',
    displayOrder: 2,
    isActive: false,
  },
  {
    migrationKey: 'starter-alumni-3',
    name: 'Mr. Arun Ramanathan',
    qualification: 'PUC Science (PCMC)',
    profession: 'Technology & Software Architecture',
    description:
      'Tech executive leading cloud engineering initiatives and mentoring computer science aspirants at Stracey.',
    displayOrder: 3,
    isActive: false,
  },
];

let seededOnce = false;
async function ensureStarterAlumni() {
  if (seededOnce) return;
  for (const item of STARTER_ALUMNI) {
    const exists = await Alumni.exists({ migrationKey: item.migrationKey });
    if (!exists) {
      await Alumni.create(item);
    }
  }
  seededOnce = true;
}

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

function formatAlumni(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const hasImage = Boolean(obj.image?.contentType);
  if (obj.image) {
    delete obj.image.data;
  }
  return {
    ...obj,
    hasImage,
    imageUrl: hasImage ? `/api/alumni/${obj._id}/image` : '',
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

// @desc    Get active alumni profiles with valid uploaded images for public website
// @route   GET /api/alumni
// @access  Public
export const getPublicAlumni = async (req, res, next) => {
  try {
    await ensureStarterAlumni();
    const items = await Alumni.find({ isActive: true, 'image.data': { $ne: null } })
      .select('-image.data')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: items.map(formatAlumni),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stream alumni photo bytes from MongoDB
// @route   GET /api/alumni/:id/image
// @access  Public (active) / Admin
export const getAlumniImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Alumni image not found'));
    }

    const doc = await Alumni.findById(req.params.id).select('image isActive updatedAt');
    if (!doc || !doc.image?.data) {
      res.status(404);
      return next(new Error('Alumni image not found'));
    }

    if (!doc.isActive && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Alumni image not found'));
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

// @desc    Get all alumni records for admin
// @route   GET /api/admin/alumni
// @access  Private/Admin
export const getAdminAlumni = async (req, res, next) => {
  try {
    await ensureStarterAlumni();
    const items = await Alumni.find()
      .select('-image.data')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: items.map(formatAlumni),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single alumni record for admin
// @route   GET /api/admin/alumni/:id
// @access  Private/Admin
export const getAdminAlumniById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    const doc = await Alumni.findById(req.params.id).select('-image.data').lean();
    if (!doc) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    res.json({ success: true, data: formatAlumni(doc) });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new alumni profile with raw Buffer image in MongoDB
// @route   POST /api/admin/alumni
// @access  Private/Admin
export const createAlumni = async (req, res, next) => {
  try {
    const {
      name,
      qualification,
      profession = '',
      description,
      displayOrder = 1,
      isActive = 'true',
    } = req.body;

    if (!name?.trim() || !qualification?.trim() || !description?.trim()) {
      res.status(400);
      return next(new Error('Name, qualification, and description are required'));
    }

    if (!req.file) {
      res.status(400);
      return next(new Error('Alumni photo is required'));
    }

    if (!ALLOWED_MIME_TYPES.has(req.file.mimetype)) {
      res.status(400);
      return next(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'));
    }

    if (!isValidImageBuffer(req.file.buffer, req.file.mimetype)) {
      res.status(400);
      return next(new Error('Invalid or corrupted image file content'));
    }

    const doc = await Alumni.create({
      name: name.trim(),
      qualification: qualification.trim(),
      profession: profession.trim(),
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
      message: 'Alumni profile created successfully',
      data: formatAlumni(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an alumni profile (preserves existing image if none uploaded)
// @route   PUT /api/admin/alumni/:id
// @access  Private/Admin
export const updateAlumni = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    const doc = await Alumni.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    const { name, qualification, profession, description, displayOrder, isActive } = req.body;

    if (name !== undefined) doc.name = name.trim();
    if (qualification !== undefined) doc.qualification = qualification.trim();
    if (profession !== undefined) doc.profession = profession.trim();
    if (description !== undefined) doc.description = description.trim();
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) {
      const nextActive = isActive === true || isActive === 'true';
      if (nextActive && !doc.image?.data && !req.file) {
        res.status(400);
        return next(new Error('Please upload an alumni photo before publishing.'));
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
      message: 'Alumni profile updated successfully',
      data: formatAlumni(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle or set active status of an alumni profile
// @route   PATCH /api/admin/alumni/:id/status
// @access  Private/Admin
export const updateAlumniStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    const doc = await Alumni.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    const { isActive } = req.body;
    const nextActive =
      isActive !== undefined ? isActive === true || isActive === 'true' : !doc.isActive;

    if (nextActive && !doc.image?.data) {
      res.status(400);
      return next(new Error('Please upload an alumni photo before publishing.'));
    }

    doc.isActive = nextActive;
    await doc.save();

    res.json({
      success: true,
      message: `Alumni profile ${doc.isActive ? 'activated' : 'deactivated'} successfully`,
      data: formatAlumni(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an alumni profile
// @route   DELETE /api/admin/alumni/:id
// @access  Private/Admin
export const deleteAlumni = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    const doc = await Alumni.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Alumni record not found'));
    }

    res.json({
      success: true,
      message: 'Alumni profile deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
