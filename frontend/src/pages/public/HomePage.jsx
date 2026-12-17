import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, ExternalLink, FlaskConical, GraduationCap, Microscope, Quote, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Loading from '../../components/Loading';

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/profile/public').then(({ data }) => setProfile(data.profile)).catch(() => {}).finally(() => setLoading(false)); }, []);
  if (loading) return <Loading label="Loading research profile..."/>;
  const p = profile || {};
  const metrics = p.metrics || {};
  const interests = p.researchInterests || [];
  return <>
    <section className="hero-section"><div className="container hero-grid">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> {p.designation || 'RESEARCH FACULTY'} · {p.department || 'MECHANICAL ENGINEERING'}</div>
        <h1>{p.name || 'Tamil Selvan M'}<span className="hero-period">.</span></h1>
        <p className="hero-lead">{p.headline || 'Research. Innovation. Impact.'}</p>
        <p className="hero-description">{p.biography || 'Exploring sustainable materials, polymer composites, advanced manufacturing and data-driven engineering.'}</p>
        <div className="hero-actions"><Link className="button button-dark" to="/research-papers">Explore research <ArrowRight size={16}/></Link><Link className="button button-outline" to="/about">View profile <ArrowUpRight size={16}/></Link></div>
        <div className="hero-affiliation"><span className="affiliation-line"/><span>{p.institution || 'Sri Eshwar College of Engineering'}</span><span>·</span><span>{p.location || 'Coimbatore, India'}</span></div>
      </div>
      <div className="hero-visual">{p.heroImageUrl && <div className="hero-visual-backdrop"><img src={p.heroImageUrl} alt=""/></div>}<div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-photo-frame">{p.profileImageUrl ? <img src={p.profileImageUrl} alt={p.name || 'Faculty portrait'}/> : <div className="portrait-placeholder"><span>{(p.name || 'Faculty').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><small>RESEARCH<br/>FACULTY</small></div>}</div><div className="hero-note note-top"><FlaskConical size={16}/><span>Sustainable<br/>Materials</span></div><div className="hero-note note-bottom"><Microscope size={16}/><span>Materials<br/>Engineering</span></div><div className="visual-index">01 / RESEARCH IDENTITY</div></div>
    </div></section>
    <section className="metrics-section"><div className="container metrics-grid">
      {[[metrics.publications || '—','Total publications'],[metrics.sciWos || '—','SCI / WoS papers'],[metrics.hIndex || '—','H-index'],[metrics.citations || '—','Scopus citations'],[metrics.patents || '—','Patents']].map(([value,label]) => <div className="metric" key={label}><strong>{value}</strong><span>{label}</span></div>)}
      <p className="metric-note">Research indicators are maintained by the administrator. Please verify the latest values and update date before publication.</p>
    </div></section>
    <section className="section-block"><div className="container"><div className="section-heading"><div><div className="eyebrow">RESEARCH FOCUS</div><h2>Questions that shape<br/>my research.</h2></div><p>Interdisciplinary work connecting sustainable materials, experimental characterization, manufacturing and computational methods.</p></div>
      {interests.length ? <div className="interest-grid">{interests.map((interest,index) => <article className="interest-card" key={`${interest}-${index}`}><span className="card-number">0{index+1}</span><div className="interest-icon">{[<Sparkles key="sparkles"/>,<FlaskConical key="flask"/>,<Microscope key="microscope"/>,<BookOpen key="book"/>][index % 4]}</div><h3>{interest}</h3><p>Research interest</p><Link to="/about" aria-label={`Read about ${interest}`}><ArrowUpRight size={18}/></Link></article>)}</div> : <p className="muted-copy">Research interests will appear here when added to the faculty profile.</p>}
    </div></section>
    <section className="quote-section"><div className="container quote-inner"><Quote size={28}/><blockquote>Advancing sustainable materials through experimentation, innovation and intelligent engineering.</blockquote><span>RESEARCH PHILOSOPHY</span></div></section>
    <section className="section-block"><div className="container closing-cta"><div><div className="eyebrow">COLLABORATE</div><h2>Have a research idea<br/>or a question?</h2><p>Open to research discussions, academic collaborations and interdisciplinary opportunities.</p></div><Link to="/contact" className="button button-dark">Start a conversation <ArrowUpRight size={16}/></Link></div></section>
  </>;
}
