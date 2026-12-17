import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, GraduationCap, Image as ImageIcon, Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import api, { apiMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Notice from '../../components/Notice';

const imageFields = [
  { key: 'profileImageUrl', label: 'Main Profile Photograph', description: 'Used as the faculty portrait on the homepage.' },
  { key: 'heroImageUrl', label: 'Homepage Hero Image', description: 'Displayed behind the homepage profile portrait.' },
  { key: 'aboutImageUrl', label: 'About Section Image', description: 'Displayed alongside the public biography.' }
];

const linkFields = [
  ['linkedin', 'LinkedIn'],
  ['googleScholar', 'Google Scholar'],
  ['scopus', 'Scopus Author Profile'],
  ['orcid', 'ORCID'],
  ['researchGate', 'ResearchGate'],
  ['personalWebsite', 'Personal Website']
];

const blankProfile = {
  name: '',
  designation: '',
  department: '',
  institution: '',
  headline: '',
  biography: '',
  location: '',
  email: '',
  phone: '',
  institutionAddress: '',
  profileImageUrl: '',
  heroImageUrl: '',
  aboutImageUrl: '',
  metrics: { publications: '', sciWos: '', hIndex: '', citations: '', patents: '', updatedAt: '' },
  education: [],
  experience: [],
  researchInterests: [],
  links: { linkedin: '', googleScholar: '', scopus: '', orcid: '', researchGate: '', personalWebsite: '' }
};

const blankEducation = () => ({ degree: '', specialization: '', institution: '', startYear: '', endYear: '', description: '', cgpa: '' });
const blankExperience = () => ({ position: '', institution: '', department: '', startDate: '', endDate: '', description: '' });
const text = (value) => value === undefined || value === null ? '' : String(value);

function normalizeProfile(profile = {}) {
  return {
    ...blankProfile,
    name: text(profile.name),
    designation: text(profile.designation),
    department: text(profile.department),
    institution: text(profile.institution),
    headline: text(profile.headline),
    biography: text(profile.biography),
    location: text(profile.location),
    email: text(profile.email),
    phone: text(profile.phone),
    institutionAddress: text(profile.institutionAddress),
    profileImageUrl: text(profile.profileImageUrl),
    heroImageUrl: text(profile.heroImageUrl),
    aboutImageUrl: text(profile.aboutImageUrl),
    metrics: Object.fromEntries(Object.keys(blankProfile.metrics).map((field) => [field, text(profile.metrics?.[field])])),
    education: Array.isArray(profile.education) ? profile.education.map((item) => ({
      degree: text(item.degree || item.qualification),
      specialization: text(item.specialization),
      institution: text(item.institution),
      startYear: text(item.startYear || item.year),
      endYear: text(item.endYear),
      description: text(item.description),
      cgpa: text(item.cgpa)
    })) : [],
    experience: Array.isArray(profile.experience) ? profile.experience.map((item) => {
      const legacyPeriod = text(item.period);
      const periodParts = legacyPeriod.split(/\s+[–—-]\s+/);
      return {
        position: text(item.position || item.role || item.designation),
        institution: text(item.institution),
        department: text(item.department),
        startDate: text(item.startDate || periodParts[0] || legacyPeriod),
        endDate: text(item.endDate || periodParts[1]),
        description: text(item.description)
      };
    }) : [],
    researchInterests: Array.isArray(profile.researchInterests) ? profile.researchInterests.map(text) : [],
    links: Object.fromEntries(linkFields.map(([field]) => [field, text(profile.links?.[field])]))
  };
}

function isValidOptionalUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ProfileManagerPage() {
  const [form, setForm] = useState(blankProfile);
  const [savedForm, setSavedForm] = useState(null);
  const [imageFiles, setImageFiles] = useState({});
  const [imagePreviews, setImagePreviews] = useState({});
  const previewUrls = useRef(new Map());
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const hasUnsavedChanges = Boolean(savedForm) && (
    JSON.stringify(form) !== JSON.stringify(savedForm) ||
    Object.values(imageFiles).some(Boolean)
  );

  useEffect(() => {
    let active = true;
    api.get('/profile/admin')
      .then(({ data }) => {
        if (!active) return;
        const loaded = normalizeProfile(data.profile);
        setForm(loaded);
        setSavedForm(loaded);
      })
      .catch((error) => { if (active) setNotice({ type: 'error', text: apiMessage(error) }); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const warnBeforeLeaving = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [hasUnsavedChanges]);

  const updateField = (field, value) => setForm((previous) => ({ ...previous, [field]: value }));
  const updateMetric = (field, value) => setForm((previous) => ({ ...previous, metrics: { ...previous.metrics, [field]: value } }));
  const updateLink = (field, value) => setForm((previous) => ({ ...previous, links: { ...previous.links, [field]: value } }));

  const updateRecord = (collection, index, field, value) => {
    setForm((previous) => ({
      ...previous,
      [collection]: previous[collection].map((record, recordIndex) => recordIndex === index ? { ...record, [field]: value } : record)
    }));
  };
  const updateInterest = (index, value) => {
    setForm((previous) => ({
      ...previous,
      researchInterests: previous.researchInterests.map((interest, interestIndex) => interestIndex === index ? value : interest)
    }));
  };

  const removePreview = (field) => {
    const preview = previewUrls.current.get(field);
    if (preview) {
      URL.revokeObjectURL(preview);
      previewUrls.current.delete(field);
    }
  };

  const selectImage = (field, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice({ type: 'error', text: 'Choose a JPG, PNG or WebP image.' });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setNotice({ type: 'error', text: 'Images must be 8 MB or smaller.' });
      return;
    }
    removePreview(field);
    const preview = URL.createObjectURL(file);
    previewUrls.current.set(field, preview);
    setImageFiles((previous) => ({ ...previous, [field]: file }));
    setImagePreviews((previous) => ({ ...previous, [field]: preview }));
    setNotice({ type: '', text: '' });
  };

  const removeImage = (field, label) => {
    if (!window.confirm(`Remove ${label} from the public profile?`)) return;
    removePreview(field);
    setImageFiles((previous) => ({ ...previous, [field]: null }));
    setImagePreviews((previous) => ({ ...previous, [field]: '' }));
    setForm((previous) => ({ ...previous, [field]: '' }));
  };

  const removeRecord = (collection, index, label) => {
    if (!window.confirm(`Remove this ${label}?`)) return;
    setForm((previous) => ({ ...previous, [collection]: previous[collection].filter((_, itemIndex) => itemIndex !== index) }));
  };

  const save = async (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const invalidLink = linkFields.find(([field]) => !isValidOptionalUrl(form.links[field]));
    if (invalidLink) {
      setNotice({ type: 'error', text: `${invalidLink[1]} must be a valid HTTP or HTTPS URL.` });
      return;
    }

    setBusy(true);
    setNotice({ type: '', text: '' });
    try {
      const updated = {
        ...form,
        metrics: { ...form.metrics },
        links: { ...form.links },
        education: form.education.map((record) => ({ ...record })),
        experience: form.experience.map((record) => ({ ...record })),
        researchInterests: form.researchInterests.filter((interest) => interest.trim())
      };

      for (const { key } of imageFields) {
        const file = imageFiles[key];
        if (!file) continue;
        const payload = new FormData();
        payload.append('image', file);
        const uploaded = await api.post('/media/admin/images', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
        updated[key] = uploaded.data.image.url;
      }

      const { data } = await api.put('/profile/admin', updated);
      const normalized = normalizeProfile(data.profile);
      setForm(normalized);
      setSavedForm(normalized);
      setImageFiles({});
      setImagePreviews({});
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
      setNotice({ type: 'success', text: 'Faculty profile updated.' });
    } catch (error) {
      setNotice({ type: 'error', text: apiMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading label="Loading faculty profile..."/>;

  return <div className="admin-page profile-manager-page">
    <div className="admin-page-heading"><div><div className="eyebrow">PUBLIC PROFILE</div><h1>Profile Management</h1><p>Manage public information, images, academic records, metrics and professional links.</p></div></div>
    <Notice type={notice.type}>{notice.text}</Notice>
    {hasUnsavedChanges && <div className="notice notice-warning profile-unsaved-notice" role="status">You have unsaved profile changes. Save before leaving this page.</div>}

    <form className="profile-form" onSubmit={save}>
      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2>Basic Profile Information</h2><p>These details appear across the public portfolio.</p></div></div>
        <div className="profile-field-grid">
          <label>Full Name<input required minLength="2" maxLength="160" value={form.name} onChange={(event) => updateField('name', event.target.value)}/></label>
          <label>Designation<input value={form.designation} onChange={(event) => updateField('designation', event.target.value)}/></label>
          <label>Department<input value={form.department} onChange={(event) => updateField('department', event.target.value)}/></label>
          <label>Institution / College Name<input value={form.institution} onChange={(event) => updateField('institution', event.target.value)}/></label>
          <label className="profile-field-wide">Professional Headline<input value={form.headline} onChange={(event) => updateField('headline', event.target.value)}/></label>
          <label className="profile-field-wide">Biography / About Me<textarea rows="5" maxLength="5000" value={form.biography} onChange={(event) => updateField('biography', event.target.value)}/></label>
        </div>
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2>Contact & Institution</h2><p>Contact details are shown on the public Contact page.</p></div></div>
        <div className="profile-field-grid">
          <label>Professional Email<input type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)}/></label>
          <label>Contact Number<input type="tel" value={form.phone} onChange={(event) => updateField('phone', event.target.value)}/></label>
          <label>Location<input value={form.location} onChange={(event) => updateField('location', event.target.value)}/></label>
          <label className="profile-field-wide">Institution Address<textarea rows="3" value={form.institutionAddress} onChange={(event) => updateField('institutionAddress', event.target.value)}/></label>
        </div>
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2>Profile Images</h2><p>Images are uploaded to the existing public media storage; only their URLs are saved in the profile.</p></div></div>
        <div className="profile-image-grid">
          {imageFields.map(({ key, label, description }) => {
            const preview = imagePreviews[key] || form[key];
            return <article className="profile-image-card" key={key}>
              <div className="profile-image-preview">{preview ? <img src={preview} alt={`${label} preview`}/> : <div><ImageIcon size={28}/><span>No image uploaded</span></div>}</div>
              <div className="profile-image-card-copy"><h3>{label}</h3><p>{description}</p>
                <div className="profile-image-actions">
                  <label className="button button-outline profile-image-upload"><UploadCloud size={14}/> {preview ? 'Change Image' : 'Upload Image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectImage(key, event)}/></label>
                  {preview && <button type="button" className="small-action danger" onClick={() => removeImage(key, label)}><Trash2 size={14}/> Remove</button>}
                </div>
                <small className="profile-image-help">JPG, PNG or WebP · up to 8 MB · preview is shown before saving</small>
              </div>
            </article>;
          })}
        </div>
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2>Research Metrics</h2><p>Enter verified values manually. Saving other profile fields will not change these metrics.</p></div></div>
        <div className="profile-field-grid">
          <label>Total Publications<input inputMode="numeric" value={form.metrics.publications} onChange={(event) => updateMetric('publications', event.target.value)}/></label>
          <label>SCI Publications<input inputMode="numeric" value={form.metrics.sciWos} onChange={(event) => updateMetric('sciWos', event.target.value)}/></label>
          <label>h-index<input inputMode="numeric" value={form.metrics.hIndex} onChange={(event) => updateMetric('hIndex', event.target.value)}/></label>
          <label>Citations<input inputMode="numeric" value={form.metrics.citations} onChange={(event) => updateMetric('citations', event.target.value)}/></label>
          <label>Total Patents<input inputMode="numeric" value={form.metrics.patents} onChange={(event) => updateMetric('patents', event.target.value)}/></label>
          <label>Metrics last verified<input value={form.metrics.updatedAt || ''} onChange={(event) => updateMetric('updatedAt', event.target.value)}/></label>
        </div>
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2><GraduationCap size={18}/> Education</h2><p>Add and maintain degree and qualification history.</p></div><button type="button" className="button button-outline" onClick={() => setForm((previous) => ({ ...previous, education: [...previous.education, blankEducation()] }))}><Plus size={15}/> Add Education</button></div>
        {form.education.length ? form.education.map((record, index) => <article className="profile-repeat-card" key={`education-${index}`}>
          <div className="profile-repeat-heading"><strong>Education {index + 1}</strong><button type="button" className="small-action danger" onClick={() => removeRecord('education', index, 'education record')}><Trash2 size={14}/> Remove</button></div>
          <div className="profile-field-grid">
            <label>Degree<input required value={record.degree} onChange={(event) => updateRecord('education', index, 'degree', event.target.value)}/></label>
            <label>Specialization<input value={record.specialization} onChange={(event) => updateRecord('education', index, 'specialization', event.target.value)}/></label>
            <label className="profile-field-wide">Institution<input required value={record.institution} onChange={(event) => updateRecord('education', index, 'institution', event.target.value)}/></label>
            <label>Start Year<input type="number" min="1900" max="2200" value={record.startYear} onChange={(event) => updateRecord('education', index, 'startYear', event.target.value)}/></label>
            <label>End Year<input type="number" min="1900" max="2200" value={record.endYear} onChange={(event) => updateRecord('education', index, 'endYear', event.target.value)}/></label>
            <label>Grade / CGPA<input value={record.cgpa} onChange={(event) => updateRecord('education', index, 'cgpa', event.target.value)}/></label>
            <label className="profile-field-wide">Description<textarea rows="2" value={record.description} onChange={(event) => updateRecord('education', index, 'description', event.target.value)}/></label>
          </div>
        </article>) : <p className="profile-empty-message">No education records added.</p>}
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2><BriefcaseBusiness size={18}/> Experience</h2><p>Manage academic, research and professional appointments.</p></div><button type="button" className="button button-outline" onClick={() => setForm((previous) => ({ ...previous, experience: [...previous.experience, blankExperience()] }))}><Plus size={15}/> Add Experience</button></div>
        {form.experience.length ? form.experience.map((record, index) => <article className="profile-repeat-card" key={`experience-${index}`}>
          <div className="profile-repeat-heading"><strong>Experience {index + 1}</strong><button type="button" className="small-action danger" onClick={() => removeRecord('experience', index, 'experience record')}><Trash2 size={14}/> Remove</button></div>
          <div className="profile-field-grid">
            <label>Position<input required value={record.position} onChange={(event) => updateRecord('experience', index, 'position', event.target.value)}/></label>
            <label>Institution<input required value={record.institution} onChange={(event) => updateRecord('experience', index, 'institution', event.target.value)}/></label>
            <label>Department<input value={record.department} onChange={(event) => updateRecord('experience', index, 'department', event.target.value)}/></label>
            <label>Start Date<input placeholder="Year or date" value={record.startDate} onChange={(event) => updateRecord('experience', index, 'startDate', event.target.value)}/></label>
            <label>End Date<input placeholder="Year, date or Present" value={record.endDate} onChange={(event) => updateRecord('experience', index, 'endDate', event.target.value)}/></label>
            <label className="profile-field-wide">Description<textarea rows="2" value={record.description} onChange={(event) => updateRecord('experience', index, 'description', event.target.value)}/></label>
          </div>
        </article>) : <p className="profile-empty-message">No experience records added.</p>}
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2>Research Interests</h2><p>Manage the interest tags shown on the About page.</p></div><button type="button" className="button button-outline" onClick={() => setForm((previous) => ({ ...previous, researchInterests: [...previous.researchInterests, ''] }))}><Plus size={15}/> Add Interest</button></div>
        <div className="profile-interest-list">{form.researchInterests.map((interest, index) => <div className="profile-interest-item" key={`interest-${index}`}><input aria-label={`Research interest ${index + 1}`} value={interest} onChange={(event) => updateInterest(index, event.target.value)}/><button type="button" className="small-action danger" aria-label={`Remove research interest ${index + 1}`} onClick={() => removeRecord('researchInterests', index, 'research interest')}><Trash2 size={14}/></button></div>)}</div>
      </section>

      <section className="admin-panel profile-form-section">
        <div className="profile-section-heading"><div><h2>Academic & Professional Profiles</h2><p>Optional public links open in a new tab and appear only when provided.</p></div></div>
        <div className="profile-field-grid">
          {linkFields.map(([field, label]) => <label key={field}>{label}<input type="url" inputMode="url" placeholder="https://" value={form.links[field]} onChange={(event) => updateLink(field, event.target.value)}/></label>)}
        </div>
      </section>

      <div className="profile-save-bar"><span>{hasUnsavedChanges ? 'Unsaved changes' : 'All changes saved'}</span><button className="button button-dark" disabled={busy || !savedForm}>{busy ? 'Saving profile...' : 'Save Profile Changes'} <Save size={15}/></button></div>
    </form>
  </div>;
}
