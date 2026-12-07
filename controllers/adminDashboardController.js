import Gallery from '../models/Gallery.js';
import Staff from '../models/Staff.js';
import Alumni from '../models/Alumni.js';
import Achievement from '../models/Achievement.js';
import News from '../models/News.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';
import CalendarEvent from '../models/CalendarEvent.js';
import DownloadFile from '../models/DownloadFile.js';
import AdmissionEligibility from '../models/AdmissionEligibility.js';
import FeeStructure from '../models/FeeStructure.js';
import AdmissionEnquiry from '../models/AdmissionEnquiry.js';
import GeneralEnquiry from '../models/GeneralEnquiry.js';

export const getAdminDashboardStats = async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      galleryTotal,
      galleryActive,
      staffTotal,
      staffActive,
      alumniTotal,
      alumniActive,
      achievementsTotal,
      achievementsActive,
      newsTotal,
      newsActive,
      eventsTotal,
      eventsActive,
      announcementsTotal,
      announcementsActive,
      calendarTotal,
      calendarActive,
      filesTotal,
      filesActive,
      eligibilityTotal,
      eligibilityActive,
      feeTotal,
      feeActive,
      admissionEnqTotal,
      admissionEnqNew,
      generalEnqTotal,
      generalEnqNew,
      recentAdmissionEnquiries,
      recentGeneralEnquiries,
      upcomingEventsList,
      upcomingCalendarList,
      recentGallery,
      recentStaff,
      recentAlumni,
      recentAchievements,
      recentNews,
      recentEvents,
      recentAnnouncements,
      recentFiles,
      admissionTrend,
      generalTrend,
    ] = await Promise.all([
      Gallery.countDocuments(),
      Gallery.countDocuments({ isPublished: true }),
      Staff.countDocuments(),
      Staff.countDocuments({ isActive: true }),
      Alumni.countDocuments(),
      Alumni.countDocuments({ isActive: true }),
      Achievement.countDocuments(),
      Achievement.countDocuments({ isActive: true }),
      News.countDocuments(),
      News.countDocuments({ isActive: true }),
      Event.countDocuments(),
      Event.countDocuments({ isActive: true }),
      Announcement.countDocuments(),
      Announcement.countDocuments({ isActive: true }),
      CalendarEvent.countDocuments(),
      CalendarEvent.countDocuments({ isActive: true }),
      DownloadFile.countDocuments(),
      DownloadFile.countDocuments({ isActive: true }),
      AdmissionEligibility.countDocuments(),
      AdmissionEligibility.countDocuments({ isActive: true }),
      FeeStructure.countDocuments(),
      FeeStructure.countDocuments({ isActive: true }),
      AdmissionEnquiry.countDocuments(),
      AdmissionEnquiry.countDocuments({ status: 'new' }),
      GeneralEnquiry.countDocuments(),
      GeneralEnquiry.countDocuments({ status: 'new' }),
      AdmissionEnquiry.find()
        .select('parentName studentName email phone applyingClass status createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      GeneralEnquiry.find()
        .select('name email phone department subject status createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Event.find({ isActive: true, eventDate: { $gte: todayStart } })
        .select('title eventDate startTime venue')
        .sort({ eventDate: 1 })
        .limit(5)
        .lean(),
      CalendarEvent.find({ isActive: true, eventDate: { $gte: todayStart } })
        .select('title eventDate category venue')
        .sort({ eventDate: 1 })
        .limit(5)
        .lean(),
      Gallery.find().select('title isPublished updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      Staff.find().select('name isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      Alumni.find().select('name isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      Achievement.find().select('title isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      News.find().select('title isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      Event.find().select('title isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      Announcement.find().select('title isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      DownloadFile.find().select('title isActive updatedAt createdAt').sort({ updatedAt: -1 }).limit(3).lean(),
      AdmissionEnquiry.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      GeneralEnquiry.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const upcomingEvents = [
      ...upcomingEventsList.map((e) => ({
        _id: e._id,
        title: e.title,
        date: e.eventDate,
        time: e.startTime || '',
        category: 'Event',
        venue: e.venue || '',
      })),
      ...upcomingCalendarList.map((c) => ({
        _id: c._id,
        title: c.title,
        date: c.eventDate,
        time: '',
        category: c.category || 'Calendar',
        venue: c.venue || '',
      })),
    ]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5);

    const recentUpdates = [
      ...recentGallery.map((i) => ({ id: i._id, title: i.title, category: 'Gallery', date: i.updatedAt || i.createdAt, isActive: i.isPublished, to: '/admin/gallery' })),
      ...recentStaff.map((i) => ({ id: i._id, title: i.name, category: 'Staff', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/staff' })),
      ...recentAlumni.map((i) => ({ id: i._id, title: i.name, category: 'Alumni', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/alumni' })),
      ...recentAchievements.map((i) => ({ id: i._id, title: i.title, category: 'Achievement', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/achievements/academic' })),
      ...recentNews.map((i) => ({ id: i._id, title: i.title, category: 'News', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/news-events/news' })),
      ...recentEvents.map((i) => ({ id: i._id, title: i.title, category: 'Event', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/news-events/events' })),
      ...recentAnnouncements.map((i) => ({ id: i._id, title: i.title, category: 'Announcement', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/news-events/announcements' })),
      ...recentFiles.map((i) => ({ id: i._id, title: i.title, category: 'File / PDF', date: i.updatedAt || i.createdAt, isActive: i.isActive, to: '/admin/files' })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    const trendMap = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      trendMap[key] = { date: key, admission: 0, general: 0 };
    }
    admissionTrend.forEach((r) => {
      if (trendMap[r._id]) trendMap[r._id].admission = r.count;
    });
    generalTrend.forEach((r) => {
      if (trendMap[r._id]) trendMap[r._id].general = r.count;
    });

    res.json({
      success: true,
      data: {
        counts: {
          gallery: { total: galleryTotal, active: galleryActive },
          staff: { total: staffTotal, active: staffActive },
          alumni: { total: alumniTotal, active: alumniActive },
          achievements: { total: achievementsTotal, active: achievementsActive },
          news: { total: newsTotal, active: newsActive },
          events: { total: eventsTotal, active: eventsActive },
          announcements: { total: announcementsTotal, active: announcementsActive },
          calendar: { total: calendarTotal, active: calendarActive },
          files: { total: filesTotal, active: filesActive },
          eligibility: { total: eligibilityTotal, active: eligibilityActive },
          feeStructure: { total: feeTotal, active: feeActive },
          admissionEnquiries: { total: admissionEnqTotal, newCount: admissionEnqNew },
          generalEnquiries: { total: generalEnqTotal, newCount: generalEnqNew },
        },
        recentAdmissionEnquiries,
        recentGeneralEnquiries,
        upcomingEvents,
        recentUpdates,
        enquiryTrend: Object.values(trendMap),
      },
    });
  } catch (error) {
    next(error);
  }
};
