import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import Homepage from '../models/Homepage.js';
import About from '../models/About.js';
import Academic from '../models/Academic.js';
import Faculty from '../models/Faculty.js';
import GalleryCategory from '../models/GalleryCategory.js';
import Gallery from '../models/Gallery.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';
import Admission from '../models/Admission.js';
import Contact from '../models/Contact.js';
import WebsiteSettings from '../models/WebsiteSettings.js';

dotenv.config();

const seedData = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before seeding.');
    }

    await connectDB();

    // 1. Admin
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await Admin.create({
        name: 'Stracey Administrator',
        email: adminEmail,
        password: adminPassword,
        role: 'superadmin',
      });
      console.log(`Admin created: ${adminEmail}`);
    }

    // 2. Website Settings
    if ((await WebsiteSettings.countDocuments()) === 0) {
      await WebsiteSettings.create({
        siteTitle: 'Stracey Memorial Education Society',
        shortName: 'Stracey Memorial',
        tagline: 'Growing Minds. Building Futures.',
        establishedYear: '1964',
        footerDescription:
          'Founded in 1964 by Late Mr. Ralph Stracey (ICS Retd.), Stracey Memorial Education Society nurtures students from Nursery to Pre-University in the heart of Bengaluru.',
        copyrightText: '© 2026 Stracey Memorial Education Society. All rights reserved.',
        socialLinks: {
          facebook: 'https://facebook.com',
          instagram: 'https://instagram.com',
          youtube: 'https://youtube.com',
          linkedin: 'https://linkedin.com',
        },
      });
    }

    // 3. Contact
    if ((await Contact.countDocuments()) === 0) {
      await Contact.create({
        address: "#52, St. Mark's Road, Shanthala Nagar, Ashok Nagar, Bengaluru - 560001, Karnataka, India",
        phone: '+91 80 2559 5235',
        altPhone: '+91 80 2559 2558',
        email: 'straceymemorial@gmail.com',
        admissionEmail: 'admissions@stracey50.com',
        officeHours: 'Monday to Friday: 8:30 AM - 4:00 PM | Saturday: 8:30 AM - 1:00 PM',
        mapEmbedUrl:
          'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.985!2d77.600!3d12.971!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE1LjYiTiA3N8KwMzYnMDAuMCJF!5e0!3m2!1sen!2sin!4v1700000000000',
        socialLinks: {
          facebook: 'https://facebook.com',
          instagram: 'https://instagram.com',
          youtube: 'https://youtube.com',
          linkedin: 'https://linkedin.com',
        },
      });
    }

    // 4. Homepage
    if ((await Homepage.countDocuments()) === 0) {
      await Homepage.create({
        heroEyebrow: 'ESTABLISHED 1964',
        heroTitleLine1: 'Growing Minds.',
        heroTitleLine2: 'Building Futures.',
        heroDescription:
          'For over six decades, we have nurtured young minds through education rooted in values, discipline, curiosity, and opportunity.',
        heroPrimaryCtaText: 'Admissions Open 2026–27',
        heroPrimaryCtaLink: '/admissions',
        heroSecondaryCtaText: 'Explore Campus',
        heroSecondaryCtaLink: '/about',
        stats: [
          { label: 'Years of Educational Heritage', value: '60+' },
          { label: 'Academic Divisions', value: '4' },
          { label: 'Dedicated Educators', value: '45+' },
          { label: 'Alumni Across the Globe', value: '15,000+' },
        ],
        highlights: [
          { title: '60+ Years Heritage', description: 'Serving Bengaluru since 1964 with values-driven education.', icon: 'Award' },
          { title: 'Composite Campus', description: 'Seamless journey from Nursery through Pre-University.', icon: 'GraduationCap' },
          { title: 'Accessible Excellence', description: 'Quality English-medium education at an affordable fee structure.', icon: 'Wallet' },
        ],
      });
    }

    // 5. About
    if ((await About.countDocuments()) === 0) {
      await About.create({
        introduction: {
          title: 'About Stracey Memorial Education Society',
          description:
            "Founded in July 1964 by Late Mr. Ralph Stracey (ICS Retd.) in filial tribute to his parents Daniel Augustine Stracey & Ethel Henrietta Stracey, Stracey Memorial stands as a beacon of affordable, values-driven education on St. Mark's Road, Bengaluru.",
        },
        history: {
          title: 'Our Heritage Since 1964',
          content:
            'Beginning with a single pupil in 1964, Stracey Memorial has grown into a four-division composite institution serving thousands of families across Bengaluru.',
          milestones: [
            { year: '1964', title: 'Foundation', description: 'Established by Mr. Ralph Stracey (ICS Retd.) on St. Mark\'s Road.' },
            { year: '1980s', title: 'High School Expansion', description: 'Expanded into full-fledged Karnataka State Board High School.' },
            { year: '2000s', title: 'Composite PU College', description: 'Added Science and Commerce Pre-University streams.' },
            { year: '2024', title: 'Diamond Jubilee', description: 'Celebrated 60 glorious years of educational service.' },
          ],
        },
        vision: 'To nurture intellectually curious, ethically grounded, and socially responsible citizens.',
        mission: [
          'Provide accessible, high-quality English-medium education.',
          'Foster discipline, integrity, and respect for diversity.',
          'Encourage holistic growth through academics, sports, and arts.',
        ],
        principalMessage: {
          title: 'A Tradition of Values, Discipline, and Holistic Opportunity',
          name: 'Prof. Ravindra Kumar V.R.',
          qualification: 'M.Sc., B.Ed., M.Phil.',
          designation: 'Principal, Stracey Memorial Composite PU College',
          image: {
            url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=600',
            publicId: '',
          },
          paragraphs: [
            'Welcome to Stracey Memorial Education Society. Since our humble beginnings in July 1964 with a single pupil, Stracey has stood as a beacon of affordable, values-driven education in the heart of Bengaluru Cantonment.',
            'Our composite campus nurtures each learner from their earliest kindergarten moments through the decisive pre-university board examinations.',
          ],
        },
      });
    }

    // 6. Academics
    if ((await Academic.countDocuments()) === 0) {
      await Academic.insertMany([
        {
          divisionName: 'Stracey Memorial Nursery School',
          slug: 'nursery',
          gradeRange: 'Pre-KG, LKG & UKG',
          description: 'Joyful early-childhood foundation focused on curiosity, motor skills, and social confidence.',
          curriculum: 'Play-way & Montessori-inspired early learning',
          subjects: ['English Phonics', 'Number Readiness', 'Environmental Awareness', 'Art & Craft', 'Music & Movement'],
          facilities: ['Activity Rooms', 'Safe Play Area', 'Audio-Visual Storytelling'],
          order: 1,
        },
        {
          divisionName: 'Stracey Memorial Primary School',
          slug: 'primary',
          gradeRange: 'Classes 1 to 7',
          description: 'Building strong literacy, numeracy, scientific temper, and moral character.',
          curriculum: 'Karnataka State Board (English Medium)',
          subjects: ['English', 'Kannada / Hindi', 'Mathematics', 'Science', 'Social Studies', 'Computer Science'],
          facilities: ['Smart Classrooms', 'Reading Library', 'Computer Lab'],
          order: 2,
        },
        {
          divisionName: 'Stracey Memorial High School',
          slug: 'high-school',
          gradeRange: 'Classes 8 to 10 (SSLC)',
          description: 'Rigorous academic preparation, laboratory practicals, and leadership development.',
          curriculum: 'Karnataka State SSLC Board',
          subjects: ['English', 'Kannada / Hindi / Sanskrit', 'Mathematics', 'Science', 'Social Science'],
          facilities: ['Physics, Chemistry & Biology Labs', 'Computer Lab', 'Sports Grounds'],
          order: 3,
        },
        {
          divisionName: 'Stracey Memorial Composite PU College',
          slug: 'pre-university',
          gradeRange: 'I & II PUC (Science & Commerce)',
          description: 'Focused board and competitive exam readiness with experienced lecturers.',
          curriculum: 'Karnataka Department of Pre-University Education',
          subjects: ['PCMB', 'PCMC', 'CEBA', 'HEBA'],
          facilities: ['Advanced Science Labs', 'Commerce Lab', 'Reference Library'],
          order: 4,
        },
      ]);
    }

    // 7. Faculty
    if ((await Faculty.countDocuments()) === 0) {
      await Faculty.insertMany([
        {
          name: 'Prof. Ravindra Kumar V.R.',
          designation: 'College Principal',
          department: 'Science & Administration',
          institution: 'Stracey Memorial Composite PU College',
          qualification: 'M.Sc., B.Ed., M.Phil.',
          experience: '24+ Years',
          image: { url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=500', publicId: '' },
          displayOrder: 1,
        },
        {
          name: 'Mrs. Margaret Fernandez',
          designation: 'Headmistress',
          department: 'High School Section',
          institution: 'Stracey Memorial High School',
          qualification: 'M.A., B.Ed.',
          experience: '20+ Years',
          image: { url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=500', publicId: '' },
          displayOrder: 2,
        },
        {
          name: 'Mrs. Sujatha Nair',
          designation: 'Senior Lecturer in Accountancy',
          department: 'Commerce',
          institution: 'Stracey Memorial Composite PU College',
          qualification: 'M.Com., M.Phil., B.Ed.',
          experience: '18 Years',
          image: { url: 'https://images.unsplash.com/photo-1580894732483-33924f3bfd5f?auto=format&fit=crop&q=80&w=500', publicId: '' },
          displayOrder: 3,
        },
      ]);
    }

    // 8. Gallery Categories & Items
    if ((await GalleryCategory.countDocuments()) === 0) {
      await GalleryCategory.insertMany([
        { name: 'Campus', slug: 'campus' },
        { name: 'Academics', slug: 'academics' },
        { name: 'Sports', slug: 'sports' },
        { name: 'Cultural', slug: 'cultural' },
        { name: 'Events', slug: 'events' },
      ]);
    }

    if ((await Gallery.countDocuments()) === 0) {
      await Gallery.insertMany([
        {
          title: "Stracey Memorial Main Campus on St. Mark's Road",
          category: 'Campus',
          caption: "The historic education complex situated at #52, St. Mark's Road in central Bengaluru.",
          image: { url: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1000', publicId: '' },
        },
        {
          title: 'Advanced Physics & Chemistry Practical Labs',
          category: 'Academics',
          caption: 'PU students testing analytical chemistry experiments under lecturer supervision.',
          image: { url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=1000', publicId: '' },
        },
        {
          title: 'Annual Sports Meet Track & Field Events',
          category: 'Sports',
          caption: 'Students competing in relay races, sprints, and team sports tournaments.',
          image: { url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=1000', publicId: '' },
        },
      ]);
    }

    // 9. Events
    if ((await Event.countDocuments()) === 0) {
      await Event.insertMany([
        {
          title: 'Stracey Annual Science Exhibition & STEM Model Showcase',
          date: new Date('2026-12-15'),
          displayDate: '15 December 2026',
          time: '9:30 AM – 3:30 PM',
          category: 'Academic',
          location: 'Main Campus Auditorium & Labs',
          description: 'Interactive science projects, robotics displays, working eco-models, and live chemistry demonstrations.',
          image: { url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=800', publicId: '' },
        },
        {
          title: 'Pre-University Preparatory Examination Series',
          date: new Date('2027-01-05'),
          displayDate: '05 January 2027',
          time: '10:00 AM – 1:15 PM',
          category: 'Examination',
          location: 'Examination Halls',
          description: 'Comprehensive model test papers simulating the Karnataka State PU Board examination environment.',
          image: { url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800', publicId: '' },
        },
      ]);
    }

    // 10. Announcements
    if ((await Announcement.countDocuments()) === 0) {
      await Announcement.insertMany([
        {
          title: 'Admissions Open for Academic Year 2026–27',
          badge: 'Admissions',
          date: 'November 2026',
          urgent: true,
          summary: "Applications open for Nursery, Primary (Class 1–7), High School (Class 8–10), and I PUC (Science & Commerce streams).",
          link: '/admission-enquiry',
          isPublished: true,
        },
        {
          title: 'Karnataka State Pre-University Board Examination Notice',
          badge: 'Exams',
          date: 'November 2026',
          urgent: false,
          summary: 'Timetable guidelines and hall ticket distribution schedule for I and II PUC preparatory examinations have been announced.',
          link: '/downloads',
          isPublished: true,
        },
      ]);
    }

    // 11. Admission Info
    if ((await Admission.countDocuments()) === 0) {
      await Admission.create({
        academicYear: '2026–27',
        isOpen: true,
        overviewTitle: 'Admissions Open for Academic Year 2026–27',
        overviewDescription:
          'We welcome applications for Nursery, Primary School, High School, and Composite Pre-University College.',
        instructions: [
          'Collect the application form from the campus office or submit an online enquiry.',
          'Attach attested copies of birth certificate and previous academic marksheets.',
          'Attend the scheduled interaction/assessment session with parents.',
        ],
        eligibility: [
          { division: 'Nursery (Pre-KG / LKG / UKG)', criteria: 'Minimum 3 years as of June 1st for Pre-KG.' },
          { division: 'Primary & High School (Class 1–10)', criteria: 'Transfer Certificate and previous year pass record.' },
          { division: 'I PUC (Science & Commerce)', criteria: 'Pass in SSLC / 10th Standard Board Examination.' },
        ],
        importantDates: [
          { label: 'Application Issue Begins', date: '1st November 2026' },
          { label: 'Interaction & Document Verification', date: 'Ongoing (Mon–Sat)' },
        ],
        documentsRequired: [
          'Birth Certificate',
          'Transfer Certificate (TC)',
          'Previous Academic Marks Card',
          '4 Passport-size Photographs',
          'Aadhaar Card Copy',
        ],
      });
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedData();
