import mongoose from 'mongoose';
import FeeStructure from '../models/FeeStructure.js';
import FeeStructureSettings from '../models/FeeStructureSettings.js';

const DEFAULT_FEE_RECORDS = [
  {
    streamName: 'Science (PCMB)',
    subjectCombination: 'Physics, Chem, Maths, Biology',
    firstPucFee: 46000,
    secondPucFee: 41000,
    displayOrder: 1,
    isActive: true,
  },
  {
    streamName: 'Science (PCMC)',
    subjectCombination: 'Physics, Chem, Maths, Computer Sci',
    firstPucFee: 48500,
    secondPucFee: 43000,
    displayOrder: 2,
    isActive: true,
  },
  {
    streamName: 'Commerce (CEBA)',
    subjectCombination: 'Computer Sci, Econ, Bus, Accounts',
    firstPucFee: 47000,
    secondPucFee: 42000,
    displayOrder: 3,
    isActive: true,
  },
  {
    streamName: 'Commerce (HEBA / SEBA)',
    subjectCombination: 'History / Soc, Econ, Bus, Accounts',
    firstPucFee: 44000,
    secondPucFee: 40500,
    displayOrder: 4,
    isActive: true,
  },
];

let seededOnce = false;
async function ensureDefaults() {
  if (seededOnce) return;
  const [feeCount, settingsCount] = await Promise.all([
    FeeStructure.countDocuments(),
    FeeStructureSettings.countDocuments(),
  ]);

  if (feeCount === 0) {
    await FeeStructure.insertMany(DEFAULT_FEE_RECORDS);
  }
  if (settingsCount === 0) {
    await FeeStructureSettings.create({});
  }
  seededOnce = true;
}

// @desc    Get public fee structure settings and active fee records
// @route   GET /api/fee-structure
// @access  Public
export const getPublicFeeStructure = async (req, res, next) => {
  try {
    await ensureDefaults();
    const [items, settings] = await Promise.all([
      FeeStructure.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
      FeeStructureSettings.findOne().lean(),
    ]);

    res.json({
      success: true,
      data: items,
      settings: settings || {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all fee structure records and settings for admin
// @route   GET /api/fee-structure/admin
// @access  Private/Admin
export const getAdminFeeStructure = async (req, res, next) => {
  try {
    await ensureDefaults();
    const [items, settings] = await Promise.all([
      FeeStructure.find().sort({ displayOrder: 1, createdAt: 1 }).lean(),
      FeeStructureSettings.findOne().lean(),
    ]);

    res.json({
      success: true,
      data: items,
      settings: settings || {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new fee structure record
// @route   POST /api/fee-structure
// @access  Private/Admin
export const createFeeStructure = async (req, res, next) => {
  try {
    const {
      streamName,
      subjectCombination,
      firstPucFee,
      secondPucFee,
      displayOrder = 1,
      isActive = true,
    } = req.body;

    if (!streamName?.trim() || !subjectCombination?.trim()) {
      res.status(400);
      return next(new Error('Stream name and subject combination are required'));
    }

    const item = await FeeStructure.create({
      streamName: streamName.trim(),
      subjectCombination: subjectCombination.trim(),
      firstPucFee: Number(firstPucFee) || 0,
      secondPucFee: Number(secondPucFee) || 0,
      displayOrder: Number(displayOrder) || 1,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({
      success: true,
      message: 'Fee structure record created successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update fee structure page settings (heading, description, note)
// @route   PUT /api/fee-structure/settings
// @access  Private/Admin
export const updateFeeSettings = async (req, res, next) => {
  try {
    await ensureDefaults();
    const { pageTitle, pageDescription, feeNote } = req.body;

    let settings = await FeeStructureSettings.findOne();
    if (!settings) {
      settings = new FeeStructureSettings();
    }

    if (pageTitle !== undefined) settings.pageTitle = pageTitle.trim();
    if (pageDescription !== undefined) settings.pageDescription = pageDescription.trim();
    if (feeNote !== undefined) settings.feeNote = feeNote.trim();

    await settings.save();

    res.json({
      success: true,
      message: 'Fee structure page settings updated successfully',
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a fee structure record
// @route   PUT /api/fee-structure/:id
// @access  Private/Admin
export const updateFeeStructure = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Fee structure record not found'));
    }

    const item = await FeeStructure.findById(req.params.id);
    if (!item) {
      res.status(404);
      return next(new Error('Fee structure record not found'));
    }

    const { streamName, subjectCombination, firstPucFee, secondPucFee, displayOrder, isActive } =
      req.body;

    if (streamName !== undefined) item.streamName = streamName.trim();
    if (subjectCombination !== undefined) item.subjectCombination = subjectCombination.trim();
    if (firstPucFee !== undefined) item.firstPucFee = Number(firstPucFee) || 0;
    if (secondPucFee !== undefined) item.secondPucFee = Number(secondPucFee) || 0;
    if (displayOrder !== undefined) item.displayOrder = Number(displayOrder) || 1;
    if (isActive !== undefined) item.isActive = isActive === true || isActive === 'true';

    await item.save();

    res.json({
      success: true,
      message: 'Fee structure record updated successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle or set active status of a fee record
// @route   PATCH /api/fee-structure/:id/status
// @access  Private/Admin
export const updateFeeStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Fee structure record not found'));
    }

    const item = await FeeStructure.findById(req.params.id);
    if (!item) {
      res.status(404);
      return next(new Error('Fee structure record not found'));
    }

    const { isActive } = req.body;
    item.isActive =
      isActive !== undefined ? isActive === true || isActive === 'true' : !item.isActive;

    await item.save();

    res.json({
      success: true,
      message: `Fee record ${item.isActive ? 'activated' : 'deactivated'} successfully`,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a fee structure record
// @route   DELETE /api/fee-structure/:id
// @access  Private/Admin
export const deleteFeeStructure = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Fee structure record not found'));
    }

    const item = await FeeStructure.findByIdAndDelete(req.params.id);
    if (!item) {
      res.status(404);
      return next(new Error('Fee structure record not found'));
    }

    res.json({
      success: true,
      message: 'Fee structure record deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
