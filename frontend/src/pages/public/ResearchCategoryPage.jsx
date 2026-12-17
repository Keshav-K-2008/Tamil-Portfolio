import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Download, FileText, Image as ImageIcon, LockKeyhole } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import api, { apiMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Notice from '../../components/Notice';

const categories = {
  publications: { title: 'Publications', intro: 'Peer-reviewed journal articles, SCI and Scopus papers, books and book chapters.', documentCategory: 'publication', labels: ['SCI', 'Scopus', 'Journals', 'Books', 'Book Chapters'] },
  patents: { title: 'Patents', intro: 'Published, granted and pending patents and intellectual property.', documentCategory: 'patent', labels: ['Published', 'Granted', 'Pending'] },
  projects: { title: 'Funded Projects', intro: 'Research grants, funded projects and submitted proposals.', documentCategory: 'project', labels: ['Research Grants', 'Funded Research', 'Submitted Proposals'] },
  conferences: { title: 'Conferences', intro: 'Conference presentations, participation and event photographs.', documentCategory: 'conference', labels: ['Presentations', 'Participation', 'Event Photographs'] },
  reviews: { title: 'Reviewer Activities', intro: 'Journal reviewing and editorial contributions.', documentCategory: 'review', labels: ['Journal Reviewing', 'Editorial Contributions'] }
};

export default function ResearchCategoryPage() {
  const { section } = useParams();
  const config = categories[section];
  const isOverview = !section;
  const [items, setItems] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [itemsBySection, setItemsBySection] = useState({});
  const [documentsBySection, setDocumentsBySection] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeDocument, setActiveDocument] = useState(null);

  useEffect(() => {
    let active = true;
    if (section && !config) { setLoading(false); return () => { active = false; }; }
    setLoading(true);
    setError('');
    const sectionSlugs = isOverview ? Object.keys(categories) : [section];
    Promise.all([
      Promise.all(sectionSlugs.map((slug) => api.get(`/content/public/${slug}`))),
      api.get('/documents/public')
    ])
      .then(([contentResponses, documentResponse]) => {
        if (!active) return;
        const contentBySection = Object.fromEntries(contentResponses.map((response, index) => [sectionSlugs[index], response.data.items || []]));
        const publicDocuments = documentResponse.data.documents || [];
        if (isOverview) {
          setItemsBySection(contentBySection);
          setDocumentsBySection(Object.fromEntries(Object.entries(categories).map(([slug, category]) => [
            slug,
            publicDocuments.filter((doc) => doc.category === category.documentCategory)
          ])));
        } else {
          setItems(contentBySection[section] || []);
          setDocuments(publicDocuments.filter((doc) => doc.category === config.documentCategory));
        }
      })
      .catch((requestError) => { if (active) setError(apiMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [section, config, isOverview]);

  const documentModal = activeDocument && <div className="modal-backdrop" role="presentation" onClick={() => setActiveDocument(null)}><div className="pdf-modal" role="dialog" aria-modal="true" aria-label={activeDocument.title} onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><strong>{activeDocument.title}</strong><small>{activeDocument.accessMode === 'full' ? 'Complete PDF' : 'First-page preview only'}</small></div><button className="icon-button" onClick={() => setActiveDocument(null)}>×</button></div><iframe title={activeDocument.title} src={`${__APP_API_URL__ || 'http://localhost:5000/api'}/documents/public/${activeDocument._id}/view`} /></div></div>;

  if (section && !config) return <div className="container page-wrap"><h1>Research section not found</h1></div>;

  if (isOverview) return <div className="page-wrap research-paper-overview"><div className="container">
    <div className="page-intro"><div className="eyebrow">RESEARCH & ACADEMIC CONTRIBUTIONS</div><h1>Research Papers<em>.</em></h1><p>Explore publications, intellectual property, funded research, conference activity and peer-review contributions.</p></div>
    {error && <Notice type="error">{error}</Notice>}
    {loading ? <Loading label="Loading research content..."/> : <div className="research-sections">
      {Object.entries(categories).map(([slug, category], sectionIndex) => {
        const sectionItems = itemsBySection[slug] || [];
        const sectionDocuments = documentsBySection[slug] || [];
        const recordCount = sectionItems.length + sectionDocuments.length;
        return <section className="research-overview-section" key={slug}>
          <header className="research-section-heading">
            <div className="eyebrow">0{sectionIndex + 1} / RESEARCH AREA</div>
            <h2>{category.title}</h2>
            <p>{category.intro}</p>
            <div className="research-section-labels">{category.labels.map((label) => <span key={label}>{label}</span>)}</div>
          </header>
          {recordCount ? <div className="research-record-list">
            {sectionItems.map((item, index) => {
              const isImageLeft = index % 2 === 0;
              const image = <div className="research-record-image">{item.imageUrl ? <img src={item.imageUrl} alt={item.title}/> : <div className="research-image-placeholder"><ImageIcon size={28}/><span>Upload an image through the faculty dashboard</span></div>}</div>;
              const details = <div className="research-record-info">
                <div className="content-card-top"><span className="content-type">{category.title}</span><span>{item.year || ''}</span></div>
                <h3>{item.title}</h3>
                {item.summary && <p>{item.summary}</p>}
                {item.data && Object.entries(item.data).some(([, value]) => value !== '' && value !== null && typeof value !== 'object') && <div className="metadata-grid">{Object.entries(item.data).filter(([, value]) => value !== '' && value !== null && typeof value !== 'object').map(([key, value]) => <span key={key}><b>{key.replace(/([A-Z])/g, ' $1')}:</b> {String(value)}</span>)}</div>}
                <div className="research-record-actions">{item.status && <span className="status-text">{item.status}</span>}{item.externalLink && <a className="button button-outline" href={item.externalLink} target="_blank" rel="noreferrer">View {slug === 'publications' ? 'paper' : 'record'} <ArrowUpRight size={14}/></a>}<Link className="button button-dark" to={`/research-papers/${slug}`}>View Details <ArrowUpRight size={14}/></Link></div>
              </div>;
              return <article className={`research-record-row ${isImageLeft ? 'image-left' : 'image-right'}`} key={item._id}>
                {isImageLeft ? <>{image}{details}</> : <>{details}{image}</>}
              </article>;
            })}
            {sectionDocuments.map((doc, index) => {
              const isImageLeft = (sectionItems.length + index) % 2 === 0;
              const image = <div className="research-record-image"><div className="research-image-placeholder"><FileText size={28}/><span>PDF document</span></div></div>;
              const details = <div className="research-record-info">
                <div className="content-card-top"><span className="content-type">PDF DOCUMENT</span><span>{doc.year || ''}</span></div>
                <h3>{doc.title}</h3><p>{doc.description || 'Open the document preview.'}</p>
                <div className="research-record-actions"><button className="button button-outline" onClick={() => setActiveDocument(doc)}><BookOpen size={15}/>{doc.accessMode === 'full' ? 'View full PDF' : 'View first-page preview'}</button>{doc.allowDownload ? <a className="button button-dark" href={`${__APP_API_URL__ || 'http://localhost:5000/api'}/documents/public/${doc._id}/download`} target="_blank" rel="noreferrer"><Download size={15}/>Download</a> : <span className="muted-inline"><LockKeyhole size={13}/>Download disabled</span>}</div>
              </div>;
              return <article className={`research-record-row ${isImageLeft ? 'image-left' : 'image-right'}`} key={doc._id}>
                {isImageLeft ? <>{image}{details}</> : <>{details}{image}</>}
              </article>;
            })}
          </div> : <div className="empty-state"><FileText size={26}/><h3>No published records yet</h3><p>Records published through the faculty dashboard will appear here.</p></div>}
          <div className="research-section-footer"><span>{recordCount} {recordCount === 1 ? 'published record' : 'published records'}</span><Link className="text-action" to={`/research-papers/${slug}`}>View all {category.title} <ArrowUpRight size={14}/></Link></div>
        </section>;
      })}
    </div>}
    {documentModal}
  </div></div>;

  return <div className="page-wrap"><div className="container">
    <div className="page-intro"><div className="eyebrow">RESEARCH & ACADEMIC CONTRIBUTIONS</div><h1>{config.title}<em>.</em></h1><p>{config.intro}</p></div>
    {loading ? <Loading/> : <>
      {error && <Notice type="error">{error}</Notice>}
      <div className="research-record-list">
        {items.map((item, index) => {
          const isImageLeft = index % 2 === 0;
          const image = <div className="research-record-image">{item.imageUrl ? <img src={item.imageUrl} alt={item.title}/> : <div className="research-image-placeholder"><ImageIcon size={28}/><span>Upload an image through the faculty dashboard</span></div>}</div>;
          const details = <div className="research-record-info">
            <div className="content-card-top"><span className="content-type">{config.title}</span><span>{item.year || ''}</span></div>
            <h2>{item.title}</h2>
            {item.summary && <p>{item.summary}</p>}
            {item.data && Object.entries(item.data).some(([, value]) => value !== '' && value !== null && typeof value !== 'object') && <div className="metadata-grid">{Object.entries(item.data).filter(([, value]) => value !== '' && value !== null && typeof value !== 'object').map(([key, value]) => <span key={key}><b>{key.replace(/([A-Z])/g, ' $1')}:</b> {String(value)}</span>)}</div>}
            <div className="research-record-actions">{item.status && <span className="status-text">{item.status}</span>}{item.externalLink && <a className="button button-outline" href={item.externalLink} target="_blank" rel="noreferrer">View {section === 'publications' ? 'paper' : 'record'} <ArrowUpRight size={14}/></a>}</div>
          </div>;
          return <article className={`research-record-row ${isImageLeft ? 'image-left' : 'image-right'}`} key={item._id}>
            {isImageLeft ? <>{image}{details}</> : <>{details}{image}</>}
          </article>;
        })}
        {documents.map((doc, index) => {
          const isImageLeft = (items.length + index) % 2 === 0;
          const image = <div className="research-record-image"><div className="research-image-placeholder"><FileText size={28}/><span>PDF document</span></div></div>;
          const details = <div className="research-record-info">
            <div className="content-card-top"><span className="content-type">PDF DOCUMENT</span><span>{doc.year || ''}</span></div>
            <h2>{doc.title}</h2><p>{doc.description || 'Open the document preview.'}</p>
            <div className="research-record-actions"><button className="button button-outline" onClick={() => setActiveDocument(doc)}><BookOpen size={15}/>{doc.accessMode === 'full' ? 'View full PDF' : 'View first-page preview'}</button>{doc.allowDownload ? <a className="button button-dark" href={`${__APP_API_URL__ || 'http://localhost:5000/api'}/documents/public/${doc._id}/download`} target="_blank" rel="noreferrer"><Download size={15}/>Download</a> : <span className="muted-inline"><LockKeyhole size={13}/>Download disabled</span>}</div>
          </div>;
          return <article className={`research-record-row ${isImageLeft ? 'image-left' : 'image-right'}`} key={doc._id}>
            {isImageLeft ? <>{image}{details}</> : <>{details}{image}</>}
          </article>;
        })}
      </div>
      {!items.length && !documents.length && <div className="empty-state"><FileText size={30}/><h3>Research information is being updated</h3><p>New records will appear here as they are published.</p></div>}
    </>}
    {documentModal}
  </div></div>;
}
