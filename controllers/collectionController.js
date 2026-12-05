import Academic from '../models/Academic.js';
import Faculty from '../models/Faculty.js';
import Gallery from '../models/Gallery.js';
import GalleryCategory from '../models/GalleryCategory.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';
import Enquiry from '../models/Enquiry.js';
import { deleteImageFile } from '../utils/imageHelper.js';

const createCrudHandlers = (Model, name, defaultSort = { createdAt: -1 }) => ({
  getAll: async (req, res, next) => {
    try {
      const { page = 1, limit = 50, search = '', ...filters } = req.query;
      const query = {};

      Object.keys(filters).forEach((key) => {
        if (filters[key] !== '' && filters[key] !== undefined) {
          query[key] = filters[key];
        }
      });

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } },
          { divisionName: { $regex: search, $options: 'i' } },
          { studentName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }

      const skip = (Number(page) - 1) * Number(limit);
      const [items, total] = await Promise.all([
        Model.find(query).sort(defaultSort).skip(skip).limit(Number(limit)).lean(),
        Model.countDocuments(query),
      ]);

      res.json({
        success: true,
        data: items,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error) {
      next(error);
    }
  },

  getOne: async (req, res, next) => {
    try {
      const item = await Model.findById(req.params.id).lean();
      if (!item) {
        res.status(404);
        return next(new Error(`${name} not found`));
      }
      res.json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  },

  create: async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      res.status(201).json({
        success: true,
        message: `${name} created successfully`,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
      const existing = await Model.findById(req.params.id);
      if (!existing) {
        res.status(404);
        return next(new Error(`${name} not found`));
      }

      // If image is being replaced, delete old image
      if (
        req.body.image?.publicId &&
        existing.image?.publicId &&
        req.body.image.publicId !== existing.image.publicId
      ) {
        await deleteImageFile(existing.image.publicId);
      }

      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });

      res.json({
        success: true,
        message: `${name} updated successfully`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  },

  remove: async (req, res, next) => {
    try {
      const existing = await Model.findById(req.params.id);
      if (!existing) {
        res.status(404);
        return next(new Error(`${name} not found`));
      }

      if (existing.image?.publicId) {
        await deleteImageFile(existing.image.publicId);
      }

      await existing.deleteOne();
      res.json({
        success: true,
        message: `${name} deleted successfully`,
      });
    } catch (error) {
      next(error);
    }
  },
});

export const academicHandlers = createCrudHandlers(Academic, 'Academic division', { order: 1 });
export const facultyHandlers = createCrudHandlers(Faculty, 'Faculty member', { displayOrder: 1, name: 1 });
export const galleryHandlers = createCrudHandlers(Gallery, 'Gallery item', { createdAt: -1 });
export const galleryCategoryHandlers = createCrudHandlers(GalleryCategory, 'Gallery category', { name: 1 });
export const eventHandlers = createCrudHandlers(Event, 'Event', { date: -1 });
export const announcementHandlers = createCrudHandlers(Announcement, 'Announcement', { createdAt: -1 });
export const enquiryHandlers = createCrudHandlers(Enquiry, 'Enquiry', { createdAt: -1 });
