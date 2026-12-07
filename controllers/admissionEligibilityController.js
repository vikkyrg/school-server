import mongoose from 'mongoose';
import AdmissionEligibility from '../models/AdmissionEligibility.js';

const DEFAULT_ELIGIBILITY_ITEMS = [
  {
    title: 'Original Transfer Certificate (TC) from the previous school/college',
    description: '',
    displayOrder: 1,
    isActive: true,
  },
  {
    title: 'Marks Card / Statement of marks of the qualifying examination (SSLC / 10th standard)',
    description: '',
    displayOrder: 2,
    isActive: true,
  },
  {
    title: 'Conduct & Character Certificate from the Head of the Institution last attended',
    description: '',
    displayOrder: 3,
    isActive: true,
  },
  {
    title: 'Copy of Student Aadhar Card and Parent Identification',
    description: '',
    displayOrder: 4,
    isActive: true,
  },
  {
    title: 'Passport-size recent photographs (4 copies)',
    description: '',
    displayOrder: 5,
    isActive: true,
  },
  {
    title: 'Caste and Income Certificate (where applicable for government scholarship eligibility)',
    description: '',
    displayOrder: 6,
    isActive: true,
  },
  {
    title: 'Migration Certificate (for students coming from boards other than Karnataka SSLC/ICSE/CBSE)',
    description: '',
    displayOrder: 7,
    isActive: true,
  },
];

let seededOnce = false;
async function ensureDefaultEligibilityItems() {
  if (seededOnce) return;
  const count = await AdmissionEligibility.countDocuments();
  if (count === 0) {
    await AdmissionEligibility.insertMany(DEFAULT_ELIGIBILITY_ITEMS);
  }
  seededOnce = true;
}

// @desc    Get active admission eligibility items for public website
// @route   GET /api/admission-eligibility
// @access  Public
export const getPublicEligibilityItems = async (req, res, next) => {
  try {
    await ensureDefaultEligibilityItems();
    const items = await AdmissionEligibility.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all admission eligibility items for admin
// @route   GET /api/admission-eligibility/admin
// @access  Private/Admin
export const getAdminEligibilityItems = async (req, res, next) => {
  try {
    await ensureDefaultEligibilityItems();
    const items = await AdmissionEligibility.find()
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new admission eligibility item
// @route   POST /api/admission-eligibility
// @access  Private/Admin
export const createEligibilityItem = async (req, res, next) => {
  try {
    const { title, description = '', displayOrder = 1, isActive = true } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      return next(new Error('Document / Eligibility title is required'));
    }

    const item = await AdmissionEligibility.create({
      title: title.trim(),
      description: description.trim(),
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({
      success: true,
      message: 'Eligibility item created successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an admission eligibility item
// @route   PUT /api/admission-eligibility/:id
// @access  Private/Admin
export const updateEligibilityItem = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Eligibility item not found'));
    }

    const item = await AdmissionEligibility.findById(req.params.id);
    if (!item) {
      res.status(404);
      return next(new Error('Eligibility item not found'));
    }

    const { title, description, displayOrder, isActive } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        return next(new Error('Document / Eligibility title cannot be empty'));
      }
      item.title = title.trim();
    }

    if (description !== undefined) item.description = description.trim();
    if (displayOrder !== undefined) item.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) item.isActive = isActive === true || isActive === 'true';

    await item.save();

    res.json({
      success: true,
      message: 'Eligibility item updated successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle or set active status of an eligibility item
// @route   PATCH /api/admission-eligibility/:id/status
// @access  Private/Admin
export const updateEligibilityStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Eligibility item not found'));
    }

    const item = await AdmissionEligibility.findById(req.params.id);
    if (!item) {
      res.status(404);
      return next(new Error('Eligibility item not found'));
    }

    const { isActive } = req.body;
    item.isActive =
      isActive !== undefined ? isActive === true || isActive === 'true' : !item.isActive;

    await item.save();

    res.json({
      success: true,
      message: `Eligibility item ${item.isActive ? 'activated' : 'deactivated'} successfully`,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an admission eligibility item
// @route   DELETE /api/admission-eligibility/:id
// @access  Private/Admin
export const deleteEligibilityItem = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Eligibility item not found'));
    }

    const item = await AdmissionEligibility.findByIdAndDelete(req.params.id);
    if (!item) {
      res.status(404);
      return next(new Error('Eligibility item not found'));
    }

    res.json({
      success: true,
      message: 'Eligibility item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
