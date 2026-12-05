import { uploadImageFile, deleteImageFile } from '../utils/imageHelper.js';

export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      return next(new Error('No image file provided'));
    }

    const folder = req.body.folder || 'stracey';
    const result = await uploadImageFile(req.file, folder);

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeImage = async (req, res, next) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      res.status(400);
      return next(new Error('publicId is required'));
    }
    await deleteImageFile(publicId);
    res.json({ success: true, message: 'Image deleted' });
  } catch (error) {
    next(error);
  }
};
