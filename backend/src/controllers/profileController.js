import FacultyProfile from '../models/FacultyProfile.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const safeProfileFields = [
  'name', 'designation', 'department', 'institution', 'institutionAddress', 'location', 'email', 'phone', 'headline', 'biography',
  'researchInterests', 'metrics', 'education', 'experience', 'links', 'profileImageUrl', 'heroImageUrl', 'aboutImageUrl'
];

export const getPublicProfile = asyncHandler(async (req, res) => {
  const profile = await FacultyProfile.findOne({ key: 'main' }).select(safeProfileFields.join(' ')).lean();
  res.json({ profile: profile || {} });
});

export const getAdminProfile = asyncHandler(async (req, res) => {
  let profile = await FacultyProfile.findOne({ key: 'main' });
  if (!profile) profile = await FacultyProfile.create({ key: 'main' });
  res.json({ profile });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const update = {};
  for (const key of safeProfileFields) if (Object.hasOwn(req.body, key)) update[key] = req.body[key];
  const profile = await FacultyProfile.findOneAndUpdate({ key: 'main' }, { $set: update }, { new: true, upsert: true, runValidators: true });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'UPDATE_PROFILE', resource: 'profile', resourceId: profile._id.toString(), ip: req.ip });
  res.json({ profile });
});
