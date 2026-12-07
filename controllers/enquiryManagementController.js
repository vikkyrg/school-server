import mongoose from 'mongoose';
import GeneralEnquiry, { GENERAL_ENQUIRY_STATUSES } from '../models/GeneralEnquiry.js';
import AdmissionEnquiry, { ADMISSION_ENQUIRY_STATUSES } from '../models/AdmissionEnquiry.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ==================== GENERAL ENQUIRIES ====================

export const submitGeneralEnquiry = async (req, res, next) => {
  try {
    const { name, email, phone = '', department = 'General Inquiries', subject, message } = req.body;

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      res.status(400);
      return next(new Error('Name, email, subject, and message are required'));
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      res.status(400);
      return next(new Error('Please provide a valid email address'));
    }

    const doc = await GeneralEnquiry.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: String(phone).trim(),
      department: String(department).trim() || 'General Inquiries',
      subject: subject.trim(),
      message: message.trim(),
      status: 'new',
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully.',
      data: { _id: doc._id },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminGeneralEnquiries = async (req, res, next) => {
  try {
    const items = await GeneralEnquiry.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const getAdminGeneralEnquiryById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('General enquiry not found'));
    }
    const doc = await GeneralEnquiry.findById(req.params.id).lean();
    if (!doc) {
      res.status(404);
      return next(new Error('General enquiry not found'));
    }
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateGeneralEnquiryStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('General enquiry not found'));
    }
    const { status } = req.body;
    if (!GENERAL_ENQUIRY_STATUSES.includes(status)) {
      res.status(400);
      return next(new Error(`Invalid status. Must be one of: ${GENERAL_ENQUIRY_STATUSES.join(', ')}`));
    }

    const doc = await GeneralEnquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!doc) {
      res.status(404);
      return next(new Error('General enquiry not found'));
    }
    res.json({ success: true, message: 'Status updated', data: doc });
  } catch (error) {
    next(error);
  }
};

export const deleteGeneralEnquiry = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('General enquiry not found'));
    }
    const doc = await GeneralEnquiry.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('General enquiry not found'));
    }
    res.json({ success: true, message: 'General enquiry deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== ADMISSION ENQUIRIES ====================

export const submitAdmissionEnquiry = async (req, res, next) => {
  try {
    const {
      parentName,
      studentName,
      phone,
      email,
      applyingClass,
      applyingFor,
      previousSchool,
      currentSchool,
      residentialAddress,
      address,
      specialRequests,
      message,
    } = req.body;

    const resolvedClass = (applyingClass || applyingFor || '').trim();

    if (
      !parentName?.trim() ||
      !studentName?.trim() ||
      !phone?.trim() ||
      !email?.trim() ||
      !resolvedClass
    ) {
      res.status(400);
      return next(
        new Error('Parent name, student name, phone, email, and applying class are required')
      );
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      res.status(400);
      return next(new Error('Please provide a valid email address'));
    }

    const doc = await AdmissionEnquiry.create({
      parentName: parentName.trim(),
      studentName: studentName.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      applyingClass: resolvedClass,
      previousSchool: String(previousSchool || currentSchool || '').trim(),
      residentialAddress: String(residentialAddress || address || '').trim(),
      specialRequests: String(specialRequests || message || '').trim(),
      status: 'new',
    });

    res.status(201).json({
      success: true,
      message: 'Admission enquiry submitted successfully.',
      data: { _id: doc._id },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminAdmissionEnquiries = async (req, res, next) => {
  try {
    const items = await AdmissionEnquiry.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const getAdminAdmissionEnquiryById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Admission enquiry not found'));
    }
    const doc = await AdmissionEnquiry.findById(req.params.id).lean();
    if (!doc) {
      res.status(404);
      return next(new Error('Admission enquiry not found'));
    }
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateAdmissionEnquiryStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Admission enquiry not found'));
    }
    const { status } = req.body;
    if (!ADMISSION_ENQUIRY_STATUSES.includes(status)) {
      res.status(400);
      return next(
        new Error(`Invalid status. Must be one of: ${ADMISSION_ENQUIRY_STATUSES.join(', ')}`)
      );
    }

    const doc = await AdmissionEnquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!doc) {
      res.status(404);
      return next(new Error('Admission enquiry not found'));
    }
    res.json({ success: true, message: 'Status updated', data: doc });
  } catch (error) {
    next(error);
  }
};

export const deleteAdmissionEnquiry = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(404);
      return next(new Error('Admission enquiry not found'));
    }
    const doc = await AdmissionEnquiry.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Admission enquiry not found'));
    }
    res.json({ success: true, message: 'Admission enquiry deleted' });
  } catch (error) {
    next(error);
  }
};
