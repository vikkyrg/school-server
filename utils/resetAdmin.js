import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';

dotenv.config();

const resetAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before running this command.');
  }

  await connectDB();

  try {
    let admin = await Admin.findOne({ email });

    if (admin) {
      admin.password = password;
      await admin.save();
    } else {
      admin = await Admin.create({
        name: 'Stracey Administrator',
        email,
        password,
        role: 'superadmin',
      });
    }

    console.log(`Admin credentials synchronized for ${email}.`);
  } finally {
    await mongoose.disconnect();
  }
};

resetAdmin().catch((error) => {
  console.error('Admin credential setup failed:', error.message);
  process.exitCode = 1;
});
