import 'dotenv/config';
import { connectDatabase } from '../config/db.js';
import FacultyProfile from '../models/FacultyProfile.js';

const profile = {
  key: 'main',
  name: 'Tamil Selvan M',
  designation: 'Research Faculty',
  department: 'Department of Mechanical Engineering',
  institution: 'Sri Eshwar College of Engineering',
  location: 'Coimbatore, Tamil Nadu, India',
  email: 'tamilmmech@gmail.com',
  headline: 'Research. Innovation. Impact.',
  biography: 'Research-driven Mechanical Engineering academic focused on sustainable natural-fibre and polymer composites, PLA and biocomposites, fibre extraction and surface modification, advanced manufacturing, composite machining, and AI/ML-assisted materials and process optimization. Research interests also include experimental characterization, student mentoring and interdisciplinary collaboration.',
  researchInterests: [
    'Natural and lignocellulosic fibres', 'PLA and polymer matrices', 'Hybrid and nano composites',
    'Sustainable biomaterials', 'Mechanical and thermal characterization', 'FDM and 3D printing',
    'MATLAB, ANFIS and machine learning', 'PCA and K-means clustering', 'Composite machining and process optimization'
  ],
  metrics: {
    publications: '49', sciWos: '27', hIndex: '20', citations: '1,213', patents: '19',
    updatedAt: 'VERIFY CURRENT VALUES BEFORE PUBLIC LAUNCH'
  },
  education: [
    { degree: 'Ph.D. – Mechanical Engineering', specialization: 'Polymer Composites & Sustainable Materials', institution: 'Anna University, Chennai', year: 'Thesis submitted', cgpa: '8.25' },
    { degree: 'M.E. – Engineering Design', institution: 'KIT – Kalaignarkarunanidhi Institute of Technology, Coimbatore', year: '2020', cgpa: '8.42' },
    { degree: 'B.E. – Mechanical Engineering', institution: 'M. Kumarasamy College of Engineering, Karur', year: '2017', cgpa: '8.46' }
  ],
  experience: [
    { role: 'Research Faculty', institution: 'Sri Eshwar College of Engineering', period: 'Jun–Sep 2026' },
    { role: 'Assistant Professor / Head, Centre of Excellence – IoT & 3D Printing', institution: 'Dhanalakshmi Srinivasan College of Engineering, Coimbatore', period: 'Aug 2023–Jun 2026' },
    { role: 'Assistant Professor', institution: 'KIT – Kalaignarkarunanidhi Institute of Technology, Coimbatore', period: 'Jun 2020–Jun 2023' },
    { role: 'Graduate Engineer Trainee', institution: 'Madras Engineering Industries, Chennai', period: 'May 2017–Jun 2018' }
  ],
  links: { googleScholar: '', scopus: '', orcid: '', researchGate: '', linkedin: '' }
};

try {
  await connectDatabase();
  const saved = await FacultyProfile.findOneAndUpdate({ key: 'main' }, { $set: profile }, { upsert: true, new: true, runValidators: true });
  console.log(`Seeded profile: ${saved.name}`);
  console.log('IMPORTANT: Confirm employment dates, metrics, current institution and professional links before making the site public.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  const mongoose = await import('mongoose');
  await mongoose.default.disconnect();
}
