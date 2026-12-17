import { useEffect, useState } from 'react';
import { ArrowUpRight, Award, BookOpen, FileText, FolderOpen, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Loading from '../../components/Loading';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/dashboard/summary').then(({ data: result }) => setData(result)).catch(() => setData({ summary: {} })); }, []);
  if (!data) return <Loading label="Loading dashboard..."/>;
  const s = data.summary || {};
  const stats = [[s.publishedContent || 0, 'Published content', BookOpen], [s.publishedDocuments || 0, 'Public PDFs', FileText], [s.certificates || 0, 'Private certificates', Award], [s.newMessages || 0, 'New messages', MessageSquare]];
  return <div className="admin-page"><div className="admin-page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Dashboard</h1><p>Manage the public research portfolio and private academic documents.</p></div><span className="status-pill"><span/> All systems protected</span></div>
    <div className="admin-stat-grid">{stats.map(([value,label,Icon]) => <div className="admin-stat-card" key={label}><div className="admin-stat-icon"><Icon size={19}/></div><strong>{value}</strong><span>{label}</span></div>)}</div>
    <div className="admin-home-grid"><section className="admin-panel"><div className="panel-heading"><div><h2>Quick management</h2><p>Jump directly to a portfolio section.</p></div></div><div className="quick-links">{[["Publications",'/faculty-dashboard/content/publications',BookOpen],["Patents",'/faculty-dashboard/content/patents',ShieldCheck],["Documents",'/faculty-dashboard/documents',FolderOpen],["Certificates",'/faculty-dashboard/certificates',Award],["Email pipeline",'/faculty-dashboard/emails',Mail],["Contact messages",'/faculty-dashboard/messages',MessageSquare]].map(([label,to,Icon]) => <Link to={to} className="quick-link" key={to}><Icon size={18}/><span>{label}</span><ArrowUpRight size={15}/></Link>)}</div></section>
      <section className="admin-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest administrator actions.</p></div></div>{data.recentActivity?.length ? <div className="activity-list">{data.recentActivity.map((item) => <div className="activity-row" key={item._id}><span className="activity-dot"/><div><strong>{item.action.replaceAll('_',' ')}</strong><small>{item.resource} · {new Date(item.createdAt).toLocaleString()}</small></div></div>)}</div> : <div className="empty-small">No activity recorded yet.</div>}</section></div>
    <div className="admin-tip"><ShieldCheck size={19}/><div><strong>Public/private content reminder</strong><p>Certificates remain private. Public PDF documents use the access mode set in Document Management.</p></div></div>
  </div>;
}
