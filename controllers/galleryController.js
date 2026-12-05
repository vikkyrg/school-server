import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Gallery, { GALLERY_CATEGORIES } from '../models/Gallery.js';
import Admin from '../models/Admin.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

/**
 * Validate actual image binary content using magic bytes.
 */
function isValidImageBuffer(buffer, mimetype) {
  if (!buffer || buffer.length < 12) return false;

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  // WEBP: RIFF....WEBP
  const isWebp =
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP';

  if (mimetype === 'image/jpeg' || mimetype === 'image/jpg') return isJpeg;
  if (mimetype === 'image/png') return isPng;
  if (mimetype === 'image/webp') return isWebp;
  return isJpeg || isPng || isWebp;
}

function formatGalleryItem(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  delete obj.imageData;
  return {
    ...obj,
    imageUrl: `/api/gallery/${obj._id}/image`,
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

// @desc    Upload one or multiple gallery images
// @route   POST /api/gallery
// @access  Private/Admin
export const createGalleryItems = async (req, res, next) => {
  try {
    const files = [];
    if (req.file) files.push(req.file);
    if (Array.isArray(req.files)) files.push(...req.files);
    else if (req.files && typeof req.files === 'object') {
      if (Array.isArray(req.files.image)) files.push(...req.files.image);
      if (Array.isArray(req.files.images)) files.push(...req.files.images);
    }

    if (files.length === 0) {
      res.status(400);
      return next(new Error('At least one image file (JPG, PNG, or WEBP) is required'));
    }

    const { title, description = '', category, isPublished = 'true' } = req.body;

    if (!category || !GALLERY_CATEGORIES.includes(category)) {
      res.status(400);
      return next(new Error(`Invalid category. Must be one of: ${GALLERY_CATEGORIES.join(', ')}`));
    }

    const published = isPublished === true || isPublished === 'true';

    // Validate all files before inserting
    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        res.status(400);
        return next(new Error(`Unsupported file type: ${file.originalname}. Only JPG, JPEG, PNG, and WEBP are allowed.`));
      }
      if (!isValidImageBuffer(file.buffer, file.mimetype)) {
        res.status(400);
        return next(new Error(`Invalid or corrupted image content in file: ${file.originalname}`));
      }
    }

    const createdDocs = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const baseTitle = title && title.trim() ? title.trim() : file.originalname.replace(/\.[^/.]+$/, '');
      const itemTitle = files.length > 1 && title && title.trim() ? `${baseTitle} (${i + 1})` : baseTitle;

      const doc = await Gallery.create({
        title: itemTitle,
        description: description.trim(),
        category,
        imageData: file.buffer,
        imageContentType: file.mimetype === 'image/jpg' ? 'image/jpeg' : file.mimetype,
        imageOriginalName: file.originalname,
        imageSize: file.size,
        isPublished: published,
      });

      createdDocs.push(formatGalleryItem(doc));
    }

    res.status(201).json({
      success: true,
      message: `${createdDocs.length} image${createdDocs.length > 1 ? 's' : ''} uploaded successfully`,
      data: createdDocs.length === 1 ? createdDocs[0] : createdDocs,
      items: createdDocs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get gallery items (published only for public; all for admin when ?all=true)
// @route   GET /api/gallery
// @access  Public / Admin
export const getGalleryItems = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 12, all } = req.query;
    const filter = {};

    const showAll = all === 'true' && (await isAdminRequest(req));
    if (!showAll) {
      filter.isPublished = true;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Gallery.find(filter)
        .select('-imageData')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Gallery.countDocuments(filter),
    ]);

    const formatted = items.map((item) => ({
      ...item,
      imageUrl: `/api/gallery/${item._id}/image`,
    }));

    res.json({
      success: true,
      data: formatted,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single gallery item metadata
// @route   GET /api/gallery/:id
// @access  Public (published) / Admin
export const getGalleryItemById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    const doc = await Gallery.findById(req.params.id).select('-imageData').lean();
    if (!doc) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    if (!doc.isPublished && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    res.json({
      success: true,
      data: {
        ...doc,
        imageUrl: `/api/gallery/${doc._id}/image`,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stream raw image bytes from MongoDB
// @route   GET /api/gallery/:id/image
// @access  Public (published) / Admin
export const getGalleryImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Image not found'));
    }

    const doc = await Gallery.findById(req.params.id).select(
      'imageData imageContentType isPublished updatedAt'
    );

    if (!doc || !doc.imageData) {
      res.status(404);
      return next(new Error('Image not found'));
    }

    if (!doc.isPublished && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Image not found'));
    }

    res.set({
      'Content-Type': doc.imageContentType || 'image/jpeg',
      'Content-Length': doc.imageData.length,
      'Cache-Control': 'public, max-age=86400',
      'Last-Modified': doc.updatedAt ? new Date(doc.updatedAt).toUTCString() : undefined,
    });

    res.send(doc.imageData);
  } catch (error) {
    next(error);
  }
};

// @desc    Update gallery item details and optionally replace image
// @route   PUT /api/gallery/:id
// @access  Private/Admin
export const updateGalleryItem = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    const doc = await Gallery.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    const { title, description, category, isPublished } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        return next(new Error('Image title cannot be empty'));
      }
      doc.title = title.trim();
    }

    if (description !== undefined) {
      doc.description = description.trim();
    }

    if (category !== undefined) {
      if (!GALLERY_CATEGORIES.includes(category)) {
        res.status(400);
        return next(new Error(`Invalid category. Must be one of: ${GALLERY_CATEGORIES.join(', ')}`));
      }
      doc.category = category;
    }

    if (isPublished !== undefined) {
      doc.isPublished = isPublished === true || isPublished === 'true';
    }

    const file =
      req.file ||
      (req.files && Array.isArray(req.files) && req.files[0]) ||
      (req.files?.image && req.files.image[0]);

    if (file) {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        res.status(400);
        return next(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'));
      }
      if (!isValidImageBuffer(file.buffer, file.mimetype)) {
        res.status(400);
        return next(new Error('Invalid or corrupted image file content'));
      }
      doc.imageData = file.buffer;
      doc.imageContentType = file.mimetype === 'image/jpg' ? 'image/jpeg' : file.mimetype;
      doc.imageOriginalName = file.originalname;
      doc.imageSize = file.size;
    }

    await doc.save();

    res.json({
      success: true,
      message: 'Gallery item updated successfully',
      data: formatGalleryItem(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish or unpublish a gallery item
// @route   PATCH /api/gallery/:id/status
// @access  Private/Admin
export const updateGalleryStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    const doc = await Gallery.findById(req.params.id).select('-imageData');
    if (!doc) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    const { isPublished } = req.body;
    doc.isPublished =
      isPublished !== undefined ? isPublished === true || isPublished === 'true' : !doc.isPublished;

    await doc.save();

    res.json({
      success: true,
      message: `Image ${doc.isPublished ? 'published' : 'unpublished'} successfully`,
      data: formatGalleryItem(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete gallery item
// @route   DELETE /api/gallery/:id
// @access  Private/Admin
export const deleteGalleryItem = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    const doc = await Gallery.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Gallery item not found'));
    }

    res.json({
      success: true,
      message: 'Gallery item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
