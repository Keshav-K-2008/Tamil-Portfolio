import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Award, BookOpen, Boxes, BriefcaseBusiness, ChevronLeft, ClipboardList, FileText, FolderOpen, GraduationCap, LayoutDashboard, LogOut, Mail, MessageSquare, Settings, ShieldCheck, UserRound, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const nav = [
  { label: 'Overview', to: '/faculty-dashboard', icon: LayoutDashboard, end: true },
  { label: 'Profile', to: '/faculty-dashboard/profile', icon: UserRound },
  { label: 'Research Content', group: true },
  { label: 'Publications', to: '/faculty-dashboard/content/publications', icon: BookOpen },
  { label: 'Patents', to: '/faculty-dashboard/content/patents', icon: Boxes },
  { label: 'Funded Projects', to: '/faculty-dashboard/content/projects', icon: BriefcaseBusiness },
  { label: 'Conferences', to: '/faculty-dashboard/content/conferences', icon: Users },
  { label: 'Reviewer Activities', to: '/faculty-dashboard/content/reviews', icon: ClipboardList },
  { label: 'Student Projects', to: '/faculty-dashboard/content/student-projects', icon: GraduationCap },
  { label: 'Documents', to: '/faculty-dashboard/documents', icon: FolderOpen },
  { label: 'Certificates (Private)', to: '/faculty-dashboard/certificates', icon: Award },
  { label: 'Email Pipeline', to: '/faculty-dashboard/emails', icon: Mail },
  { label: 'Contact Messages', to: '/faculty-dashboard/messages', icon: MessageSquare },
  { label: 'Security', to: '/faculty-dashboard/security', icon: ShieldCheck }
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { try { await logout(); } finally { navigate('/faculty-access', { replace: true }); } };
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-brand"><span className="brand-mark">TS</span><span><strong>Faculty Console</strong><small>PORTFOLIO ADMIN</small></span></div>
      <div className="admin-profile"><div className="avatar">{admin?.name?.slice(0, 1) || 'T'}</div><div><strong>{admin?.name || 'Administrator'}</strong><small>{admin?.email}</small></div></div>
      <nav className="admin-nav">
        {nav.map((item) => item.group ? <div className="admin-nav-label" key={item.label}>{item.label}</div> : <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}><item.icon size={17}/><span>{item.label}</span></NavLink>)}
      </nav>
      <div className="admin-sidebar-bottom"><NavLink to="/" className="back-site"><ChevronLeft size={16}/> View public website</NavLink><button className="admin-nav-link logout-button" onClick={handleLogout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <div className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">RESEARCH PORTFOLIO</span><strong>Content management</strong></div><span className="admin-secure"><ShieldCheck size={15}/> Secured with 2FA</span></header><main className="admin-content"><Outlet /></main></div>
  </div>;
}
