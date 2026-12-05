import Faculty from '../models/Faculty.js';
import Gallery from '../models/Gallery.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';
import Enquiry from '../models/Enquiry.js';
import Academic from '../models/Academic.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      facultyCount,
      galleryCount,
      eventsCount,
      announcementsCount,
      enquiriesCount,
      newEnquiriesCount,
      academicsCount,
      recentEnquiries,
      upcomingEvents,
    ] = await Promise.all([
      Faculty.countDocuments(),
      Gallery.countDocuments(),
      Event.countDocuments(),
      Announcement.countDocuments({ isPublished: true }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'New' }),
      Academic.countDocuments(),
      Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
      Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(5).lean(),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          facultyCount,
          galleryCount,
          eventsCount,
          announcementsCount,
          enquiriesCount,
          newEnquiriesCount,
          academicsCount,
        },
        recentEnquiries,
        upcomingEvents,
      },
    });
  } catch (error) {
    next(error);
  }
};
