import Admin from '../models/Admin.js';
import generateToken from '../utils/generateToken.js';

export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      return next(new Error('Please provide both email and password'));
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin || !(await admin.matchPassword(password))) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    if (!admin.isActive) {
      res.status(403);
      return next(new Error('Account is deactivated. Contact superadmin.'));
    }

    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    res.json({
      success: true,
      data: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        token: generateToken(admin._id),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProfile = async (req, res) => {
  res.json({
    success: true,
    data: req.admin,
  });
};

export const logoutAdmin = async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};
