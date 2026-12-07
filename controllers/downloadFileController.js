import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import DownloadFile, { DOWNLOAD_CATEGORIES } from '../models/DownloadFile.js';
import Admin from '../models/Admin.js';

function isValidPdfBuffer(buffer) {
  if (!buffer || buffer.length < 5) return false;
  return buffer.toString('ascii', 0, 5) === '%PDF-';
}

function formatDownloadItem(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (obj.file) {
    delete obj.file.data;
  }
  return {
    ...obj,
    fileType: 'PDF',
    fileUrl: `/api/downloads/${obj._id}/file`,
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

// @desc    Get active downloadable documents for public website
// @route   GET /api/downloads?category=...
// @access  Public
export const getPublicDownloads = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'All') {
      if (!DOWNLOAD_CATEGORIES.includes(category)) {
        res.status(400);
        return next(new Error('Invalid category'));
      }
      filter.category = category;
    }

    const items = await DownloadFile.find(filter)
      .select('-file.data')
      .sort({ displayOrder: 1, updatedDate: -1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: items.map(formatDownloadItem),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download or preview PDF file from MongoDB
// @route   GET /api/downloads/:id/file
// @access  Public (active) / Admin
export const serveDownloadFile = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const doc = await DownloadFile.findById(req.params.id).select('file isActive title');
    if (!doc || !doc.file?.data) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    if (!doc.isActive && !(await isAdminRequest(req))) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const safeFilename = (doc.file.filename || `${doc.title || 'document'}.pdf`).replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    );
    const disposition = req.query.preview === 'true' ? 'inline' : 'attachment';

    res.set({
      'Content-Type': doc.file.contentType || 'application/pdf',
      'Content-Length': doc.file.data.length,
      'Content-Disposition': `${disposition}; filename="${safeFilename}"`,
      'Cache-Control': 'public, max-age=3600',
    });

    res.send(doc.file.data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all downloadable documents for admin
// @route   GET /api/admin/downloads
// @access  Private/Admin
export const getAdminDownloads = async (req, res, next) => {
  try {
    const items = await DownloadFile.find()
      .select('-file.data')
      .sort({ displayOrder: 1, updatedDate: -1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: items.map(formatDownloadItem),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single document metadata for admin
// @route   GET /api/admin/downloads/:id
// @access  Private/Admin
export const getAdminDownloadById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const doc = await DownloadFile.findById(req.params.id).select('-file.data').lean();
    if (!doc) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    res.json({ success: true, data: formatDownloadItem(doc) });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload a new PDF document to MongoDB
// @route   POST /api/admin/downloads
// @access  Private/Admin
export const createDownloadFile = async (req, res, next) => {
  try {
    const { title, category, displayOrder = 1, isActive = 'true', updatedDate } = req.body;

    if (!title?.trim() || !category?.trim()) {
      res.status(400);
      return next(new Error('Document title and category are required'));
    }

    if (!DOWNLOAD_CATEGORIES.includes(category.trim())) {
      res.status(400);
      return next(new Error('Invalid document category'));
    }

    if (!req.file) {
      res.status(400);
      return next(new Error('PDF file is required'));
    }

    if (req.file.mimetype !== 'application/pdf' || !isValidPdfBuffer(req.file.buffer)) {
      res.status(400);
      return next(new Error('Only valid PDF files are accepted'));
    }

    const doc = await DownloadFile.create({
      title: title.trim(),
      category: category.trim(),
      file: {
        data: req.file.buffer,
        contentType: 'application/pdf',
        filename: req.file.originalname,
      },
      fileSize: req.file.size,
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
      updatedDate: updatedDate ? new Date(updatedDate) : new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'PDF document uploaded successfully',
      data: formatDownloadItem(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update document metadata or replace PDF
// @route   PUT /api/admin/downloads/:id
// @access  Private/Admin
export const updateDownloadFile = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const doc = await DownloadFile.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const { title, category, displayOrder, isActive, updatedDate } = req.body;

    if (title !== undefined) doc.title = title.trim();
    if (category !== undefined) {
      if (!DOWNLOAD_CATEGORIES.includes(category.trim())) {
        res.status(400);
        return next(new Error('Invalid document category'));
      }
      doc.category = category.trim();
    }
    if (displayOrder !== undefined) doc.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) doc.isActive = isActive === true || isActive === 'true';
    if (updatedDate !== undefined) {
      doc.updatedDate = updatedDate ? new Date(updatedDate) : new Date();
    } else {
      doc.updatedDate = new Date();
    }

    if (req.file) {
      if (req.file.mimetype !== 'application/pdf' || !isValidPdfBuffer(req.file.buffer)) {
        res.status(400);
        return next(new Error('Only valid PDF files are accepted'));
      }
      doc.file = {
        data: req.file.buffer,
        contentType: 'application/pdf',
        filename: req.file.originalname,
      };
      doc.fileSize = req.file.size;
    }

    await doc.save();

    res.json({
      success: true,
      message: 'Document updated successfully',
      data: formatDownloadItem(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle or set active status of a document
// @route   PATCH /api/admin/downloads/:id/status
// @access  Private/Admin
export const updateDownloadStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const doc = await DownloadFile.findById(req.params.id).select('-file.data');
    if (!doc) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const { isActive } = req.body;
    doc.isActive =
      isActive !== undefined ? isActive === true || isActive === 'true' : !doc.isActive;

    await doc.save();

    res.json({
      success: true,
      message: `Document ${doc.isActive ? 'activated' : 'deactivated'} successfully`,
      data: formatDownloadItem(doc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a document and its binary data
// @route   DELETE /api/admin/downloads/:id
// @access  Private/Admin
export const deleteDownloadFile = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    const doc = await DownloadFile.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Document not found'));
    }

    res.json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
