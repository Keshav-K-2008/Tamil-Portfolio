import mongoose from 'mongoose';

const facultyProfileSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  name: { type: String, default: 'Tamil Selvan M' },
  designation: { type: String, default: 'Research Faculty' },
  department: { type: String, default: 'Mechanical Engineering' },
  institution: { type: String, default: 'Sri Eshwar College of Engineering' },
  institutionAddress: { type: String, default: '' },
  location: { type: String, default: 'Coimbatore, Tamil Nadu, India' },
  email: { type: String, default: 'tamilmmech@gmail.com' },
  phone: { type: String, default: '' },
  headline: { type: String, default: 'Research. Innovation. Impact.' },
  biography: { type: String, default: 'Researcher working in sustainable natural-fibre and polymer composites, biocomposites, advanced manufacturing and data-driven materials engineering.' },
  researchInterests: { type: [String], default: ['Natural-fibre composites', 'Sustainable biomaterials', 'PLA and biocomposites', 'Additive manufacturing', 'AI/ML-assisted materials optimization'] },
  metrics: {
    publications: { type: String, default: '49' },
    sciWos: { type: String, default: '27' },
    hIndex: { type: String, default: '20' },
    citations: { type: String, default: '1,213' },
    patents: { type: String, default: '19' },
    updatedAt: { type: String, default: 'Verify before publishing' }
  },
  education: { type: [mongoose.Schema.Types.Mixed], default: [] },
  experience: { type: [mongoose.Schema.Types.Mixed], default: [] },
  links: {
    googleScholar: { type: String, default: '' },
    scopus: { type: String, default: '' },
    orcid: { type: String, default: '' },
    researchGate: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    personalWebsite: { type: String, default: '' }
  },
  profileImageUrl: { type: String, default: '' },
  heroImageUrl: { type: String, default: '' },
  aboutImageUrl: { type: String, default: '' },
  cvDocumentId: { type: mongoose.Schema.Types.ObjectId, default: null }
}, { timestamps: true });

export default mongoose.model('FacultyProfile', facultyProfileSchema);
