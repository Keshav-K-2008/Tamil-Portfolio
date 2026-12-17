import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowUpRight, Mail, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client';
import SectionDropdown from '../components/SectionDropdown';

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profile, setProfile] = useState({});
  useEffect(() => { api.get('/profile/public').then(({ data }) => setProfile(data.profile || {})).catch(() => {}); }, []);
  const displayName = profile.name || 'Faculty';
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const close = () => setMenuOpen(false);
  return <div className="site-shell">
    <header className="site-header">
      <div className="container nav-wrap">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark">{initials}</span>
          <span><strong>{displayName.toUpperCase()}</strong><small>{profile.designation || 'RESEARCHER'}</small></span>
        </Link>
        <button className="mobile-menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/about" onClick={close}>About</NavLink>
          <SectionDropdown />
          <NavLink to="/student-projects" onClick={close}>Student Projects</NavLink>
          <NavLink to="/contact" onClick={close}>Contact</NavLink>
          <Link className="nav-contact" to="/contact" onClick={close}>Get in touch <ArrowUpRight size={15}/></Link>
        </nav>
      </div>
    </header>
    <main><Outlet /></main>
    <footer className="site-footer">
      <div className="container footer-top">
        <div><div className="footer-brand">{displayName.toUpperCase()}</div><p>{profile.institution || 'Academic & Research Portfolio'}</p></div>
        <div className="footer-links"><Link to="/about">About</Link><Link to="/research-papers">Research</Link><Link to="/student-projects">Student Projects</Link><Link to="/contact">Contact</Link></div>
        {profile.email && <a href={`mailto:${profile.email}`} className="footer-email"><Mail size={16}/> {profile.email}</a>}
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} {displayName}. All rights reserved.</span><span>Academic & Research Portfolio</span></div>
    </footer>
  </div>;
}
