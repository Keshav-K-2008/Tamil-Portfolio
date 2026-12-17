import { useEffect, useState } from 'react';
import { ArrowUpRight, BarChart3, BookOpen, BriefcaseBusiness, Fingerprint, Globe, GraduationCap, Linkedin } from 'lucide-react';
import api from '../../api/client';
import Loading from '../../components/Loading';

export default function AboutPage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/profile/public').then(({ data }) => setProfile(data.profile)).catch(() => {}).finally(() => setLoading(false)); }, []);
  if (loading) return <Loading/>;
  const p = profile || {};
  const profileLinks = [
    ['LinkedIn', p.links?.linkedin, Linkedin],
    ['Google Scholar', p.links?.googleScholar, GraduationCap],
    ['Scopus Author Profile', p.links?.scopus, BarChart3],
    ['ORCID', p.links?.orcid, Fingerprint],
    ['ResearchGate', p.links?.researchGate, BookOpen],
    ['Personal Website', p.links?.personalWebsite, Globe]
  ].filter(([, url]) => url);
  return <div className="page-wrap"><div className="container"><div className="page-intro"><div className="eyebrow">THE RESEARCHER</div><h1>About <em>me.</em></h1><p>A research-focused academic working at the intersection of sustainable materials, composites and advanced engineering.</p></div>
    <div className="about-layout"><div className="about-main">{p.aboutImageUrl && <img className="about-profile-image" src={p.aboutImageUrl} alt={`About ${p.name || 'the faculty member'}`}/>}<h2>Research profile</h2><p className="body-large">{p.biography || 'Research profile details will be added by the administrator.'}</p><h2>Research interests</h2><div className="tag-list">{(p.researchInterests || []).map((interest, index) => <span className="tag" key={`${interest}-${index}`}>{interest}</span>)}</div>
      <div className="about-columns"><div><h2><GraduationCap size={19}/> Education</h2>{(p.education || []).length ? p.education.map((item,index) => <div className="timeline-item" key={index}><strong>{item.degree || item.qualification || 'Qualification'}</strong>{item.specialization && <span>{item.specialization}</span>}<span>{item.institution || ''}</span><small>{[item.startYear || item.year, item.endYear].filter(Boolean).join(' – ')} {item.cgpa ? `· ${item.cgpa}` : ''}</small>{item.description && <p>{item.description}</p>}</div>) : <p className="muted-copy">Education details will be added by the administrator.</p>}</div>
      <div><h2><BriefcaseBusiness size={19}/> Experience</h2>{(p.experience || []).length ? p.experience.map((item,index) => <div className="timeline-item" key={index}><strong>{item.position || item.role || item.designation || 'Academic experience'}</strong><span>{item.institution || ''}</span>{item.department && <span>{item.department}</span>}<small>{item.period || [item.startDate, item.endDate].filter(Boolean).join(' – ')}</small>{item.description && <p>{item.description}</p>}</div>) : <p className="muted-copy">Academic experience will be added by the administrator.</p>}</div></div>
    </div><aside className="about-aside"><div className="aside-card"><div className="eyebrow">AFFILIATION</div><h3>{p.institution || ''}</h3><p>{p.department || ''}</p><p>{p.location || ''}</p></div><div className="aside-card"><div className="eyebrow">ACADEMIC & PROFESSIONAL PROFILES</div>{profileLinks.map(([name,url,Icon]) => <a className="profile-link" href={url} target="_blank" rel="noopener noreferrer" key={name}><span className="profile-link-label"><Icon size={16}/>{name}</span><ArrowUpRight size={14}/></a>)}{!profileLinks.length && <p className="muted-copy">No public profile links have been provided.</p>}</div></aside></div>
  </div></div>;
}
