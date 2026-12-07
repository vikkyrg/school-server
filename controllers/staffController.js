import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Staff from '../models/Staff.js';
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

function formatStaff(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const hasImage = Boolean(obj.image?.contentType);
  if (obj.image) delete obj.image.data;
  return {
    ...obj,
    hasImage,
    imageUrl: hasImage ? `/api/staff/${obj._id}/image` : '',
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

// @desc    Get active staff profiles for public website
// @route   GET /api/staff
// @access  Public
export const getPublicStaff = async (req, res, next) => {
  try {
    const items = await Staff.find({ isActive: true })
      .select('-image.data')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: items.map(formatStaff) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single staff profile
// @route   GET /api/staff/:id
// @access  Public (active) / Admin
export const getStaffById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Staff member not found'));
    }
    const doc = await Staff.findById(req.params.id).select('-image.data').lean();
    if (!doc || (!doc.isActive && !(await isAdminRequest(req)))) {
      res.status(404);
      return next(new Error('Staff member not found'));
    }
    res.json({ success: true, data: formatStaff(doc) });
  } catch (error) {
    next(error);
  }
};

// @desc    Stream staff photo bytes from MongoDB
// @route   GET /api/staff/:id/image
// @access  Public (active) / Admin
export const getStaffImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Staff photo not found'));
    }
    const doc = await Staff.findById(req.params.id).select('image isActive updatedAt');
    if (!doc || !doc.image?.data) {
      res.status(404);
      return next(new Error('Staff photo not found'));
    }
    if (!doc.isActive && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Staff photo not found'));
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

// @desc    Get all staff records for admin
// @route   GET /api/admin/staff
// @access  Private/Admin
export const getAdminStaff = async (req, res, next) => {
  try {
    const items = await Staff.find()
      .select('-image.data')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: items.map(formatStaff) });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new staff member with raw Buffer photo in MongoDB
// @route   POST /api/admin/staff
// @access  Private/Admin
export const createStaff = async (req, res, next) => {
  try {
    const {
      name,
      designation,
      department,
      institution,
      qualification,
      experience = '',
      biography = '',
      displayOrder = 1,
      isActive = 'true',
    } = req.body;

    if (
      !name?.trim() ||
      !designation?.trim() ||
      !department?.trim() ||
      !institution?.trim() ||
      !qualification?.trim()
    ) {
      res.status(400);
      return next(
        new Error('Name, designation, department, institution, and qualification are required')
      );
    }

    if (!req.file) {
      res.status(400);
      return next(new Error('Staff photograph is required'));
    }

    if (
      !ALLOWED_MIME_TYPES.has(req.file.mimetype) ||
      !isValidImageBuffer(req.file.buffer, req.file.mimetype)
    ) {
      res.status(400);
      return next(new Error('Invalid image file. Only JPG, JPEG, PNG, and WEBP are allowed.'));
    }

    const doc = await Staff.create({
      name: name.trim(),
      designation: designation.trim(),
      department: department.trim(),
      institution: institution.trim(),
      qualification: qualification.trim(),
      experience: experience.trim(),
      biography: biography.trim(),
      image: {
        data: req.file.buffer,
        contentType: req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype,
        filename: req.file.originalname,
      },
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({ success: true, data: formatStaff(doc) });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a staff member
// @route   PUT /api/admin/staff/:id
// @access  Private/Admin
export const updateStaff = async (req, res, next) => {
  try {
    const doc = await Staff.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Staff member not found'));
    }

    const {
      name,
      designation,
      department,
      institution,
      qualification,
      experience,
      biography,
      displayOrder,
      isActive,
    } = req.body;

    if (name !== undefined) doc.name = name.trim();
    if (designation !== undefined) doc.designation = designation.trim();
    if (department !== undefined) doc.department = department.trim();
    if (institution !== undefined) doc.institution = institution.trim();
    if (qualification !== undefined) doc.qualification = qualification.trim();
    if (experience !== undefined) doc.experience = experience.trim();
    if (biography !== undefined) doc.biography = biography.trim();
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) doc.isActive = isActive === true || isActive === 'true';

    if (req.file) {
      if (
        !ALLOWED_MIME_TYPES.has(req.file.mimetype) ||
        !isValidImageBuffer(req.file.buffer, req.file.mimetype)
      ) {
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
    res.json({ success: true, data: formatStaff(doc) });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle or set staff active status
// @route   PATCH /api/admin/staff/:id/status
// @access  Private/Admin
export const updateStaffStatus = async (req, res, next) => {
  try {
    const doc = await Staff.findById(req.params.id).select('-image.data');
    if (!doc) {
      res.status(404);
      return next(new Error('Staff member not found'));
    }
    doc.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !doc.isActive;
    await doc.save();
    res.json({ success: true, data: formatStaff(doc) });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a staff member
// @route   DELETE /api/admin/staff/:id
// @access  Private/Admin
export const deleteStaff = async (req, res, next) => {
  try {
    const doc = await Staff.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Staff member not found'));
    }
    res.json({ success: true, message: 'Staff member deleted' });
  } catch (error) {
    next(error);
  }
};
