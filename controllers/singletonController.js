import Homepage from '../models/Homepage.js';
import About from '../models/About.js';
import Admission from '../models/Admission.js';
import Contact from '../models/Contact.js';
import WebsiteSettings from '../models/WebsiteSettings.js';

const createSingletonHandlers = (Model, name) => ({
  get: async (req, res, next) => {
    try {
      let doc = await Model.findOne().lean();
      if (!doc) {
        doc = await Model.create({});
      }
      res.json({ success: true, data: doc });
    } catch (error) {
      next(error);
    }
  },
  update: async (req, res, next) => {
    try {
      let doc = await Model.findOne();
      if (!doc) {
        doc = new Model(req.body);
      } else {
        Object.assign(doc, req.body);
      }
      await doc.save();
      res.json({
        success: true,
        message: `${name} updated successfully`,
        data: doc,
      });
    } catch (error) {
      next(error);
    }
  },
});

export const homepageHandlers = createSingletonHandlers(Homepage, 'Homepage');
export const aboutHandlers = createSingletonHandlers(About, 'About');
export const admissionHandlers = createSingletonHandlers(Admission, 'Admission');
export const contactHandlers = createSingletonHandlers(Contact, 'Contact');
export const settingsHandlers = createSingletonHandlers(WebsiteSettings, 'Website Settings');
