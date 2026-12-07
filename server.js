import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import admissionEligibilityRoutes from './routes/admissionEligibilityRoutes.js';
import feeStructureRoutes from './routes/feeStructureRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import adminAchievementRoutes from './routes/adminAchievementRoutes.js';
import generalEnquiryRoutes from './routes/generalEnquiryRoutes.js';
import adminGeneralEnquiryRoutes from './routes/adminGeneralEnquiryRoutes.js';
import admissionEnquiryRoutes from './routes/admissionEnquiryRoutes.js';
import adminAdmissionEnquiryRoutes from './routes/adminAdmissionEnquiryRoutes.js';
import downloadFileRoutes from './routes/downloadFileRoutes.js';
import adminDownloadFileRoutes from './routes/adminDownloadFileRoutes.js';
import alumniRoutes from './routes/alumniRoutes.js';
import adminAlumniRoutes from './routes/adminAlumniRoutes.js';
import newsEventsRoutes from './routes/newsEventsRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import adminDashboardRoutes from './routes/adminDashboardRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';

dotenv.config();

const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);
if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

connectDB();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static folder for local uploads fallback
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Stracey API is running', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/admission-eligibility', admissionEligibilityRoutes);
app.use('/api/fee-structure', feeStructureRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/admin/achievements', adminAchievementRoutes);
app.use('/api/general-enquiries', generalEnquiryRoutes);
app.use('/api/admin/general-enquiries', adminGeneralEnquiryRoutes);
app.use('/api/admission-enquiries', admissionEnquiryRoutes);
app.use('/api/admin/admission-enquiries', adminAdmissionEnquiryRoutes);
app.use('/api/downloads', downloadFileRoutes);
app.use('/api/admin/downloads', adminDownloadFileRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/admin/alumni', adminAlumniRoutes);
app.use('/api', newsEventsRoutes);
app.use('/api', staffRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api', resourceRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
