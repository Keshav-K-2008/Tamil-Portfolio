import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const items = [
  ['', 'All Research'],
  ['publications', 'Publications'], ['patents', 'Patents'], ['projects', 'Funded Projects'],
  ['conferences', 'Conferences'], ['reviews', 'Reviewer Activities']
];

export default function SectionDropdown() {
  const [open, setOpen] = useState(false);
  return <div className="nav-dropdown" onMouseLeave={() => setOpen(false)}>
    <button className={`nav-link dropdown-trigger ${open ? 'active' : ''}`} onClick={() => setOpen((value) => !value)} aria-expanded={open}>
      Research Papers <ChevronDown size={15} />
    </button>
    {open && <div className="dropdown-menu">
      {items.map(([slug, label]) => <Link key={slug || 'all'} to={slug ? `/research-papers/${slug}` : '/research-papers'} onClick={() => setOpen(false)}>{label}</Link>)}
    </div>}
  </div>;
}
