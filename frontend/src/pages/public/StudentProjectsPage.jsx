import { useEffect, useState } from 'react';
import { ArrowUpRight, GraduationCap } from 'lucide-react';
import api from '../../api/client';
import Loading from '../../components/Loading';

export default function StudentProjectsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/content/public/student-projects').then(({ data }) => setItems(data.items || [])).catch(() => {}).finally(() => setLoading(false)); }, []);
  return <div className="page-wrap"><div className="container"><div className="page-intro"><div className="eyebrow">MENTORSHIP & INNOVATION</div><h1>Student Projects<em>.</em></h1><p>Selected student-led projects, prototypes, applied research and engineering solutions.</p></div>
    {loading ? <Loading/> : items.length ? <div className="student-grid">{items.map((item) => <article className="student-card" key={item._id}>{item.imageUrl ? <img src={item.imageUrl} alt={item.title}/> : <div className="student-placeholder"><GraduationCap size={34}/></div>}<div className="student-card-body"><span className="content-type">{item.year || 'PROJECT'}</span><h2>{item.title}</h2><p>{item.summary}</p>{item.externalLink && <a href={item.externalLink} target="_blank" rel="noreferrer">Explore project <ArrowUpRight size={14}/></a>}</div></article>)}</div> : <div className="empty-state"><GraduationCap size={30}/><h3>Student projects coming soon</h3><p>Project details and photographs will be added here.</p></div>}
  </div></div>;
}
