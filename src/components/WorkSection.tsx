import { useState } from 'react';
import { ArrowUpRight, ArrowRight, Edit3, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ExperimentItem, ProjectItem } from '../types';
import { ProjectEditModal } from './ProjectEditModal';
import { AdminControlBar } from './AdminTopBanner';
import './work.css';

type Entry = ProjectItem | ExperimentItem;
type OpenItem = (id: string) => void;

function Jacket({ item }: { item: Entry }) {
  const [failed, setFailed] = useState('');
  const [ready, setReady] = useState('');
  const image = item.coverImage || item.mediaItems?.find((frame) => frame.type === 'image')?.url;
  const posterText: Record<string, string> = {
    'sbux-passwords': '今日份\n续命成功',
    'ocean-visitor': '看不见的\n海洋访客',
    'white-rabbit': '趁热吃糖',
    'instinct-kitten': '新猫入门\n100 考',
  };
  const poster = posterText[item.id] || item.title.split('：')[0];
  return (
    <div className="jacket" data-cover-id={item.id} aria-hidden="true">
      {(!image || ready !== image) && (
        <div className="type-poster">
          <span>{poster}</span>
          {item.id === 'sbux-passwords' && (
            <div className="espresso">
              <i />
            </div>
          )}
          {item.id === 'ocean-visitor' && (
            <div className="ocean-ripples">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
      )}
      {image && failed !== image && (
        <img
          src={image}
          alt=""
          className={ready === image ? 'visible-cover' : ''}
          onLoad={() => setReady(image)}
          onError={() => setFailed(image)}
        />
      )}
    </div>
  );
}

function EntryLink({ item, onSelect, large }: { item: Entry; onSelect: OpenItem; large: boolean }) {
  const url = 'externalUrl' in item && item.externalUrl;
  const content = (
    <>
      {large && <Jacket item={item} />}
      <div className="work-details">
        <h3>{item.title}</h3>
        <span>
          {'category' in item ? item.category : item.subtitle}　{item.timeframe.trim()}
        </span>
        <ArrowUpRight aria-hidden="true" />
      </div>
    </>
  );
  return url ? (
    <a className="work-link" href={url} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <button className="work-link" onClick={() => onSelect(item.id)}>
      {content}
    </button>
  );
}

interface FeaturedProps {
  onSelectProject: OpenItem;
  onAll: () => void;
}

export function Featured({ onSelectProject, onAll }: FeaturedProps) {
  const { projects, experiments } = usePortfolio();
  const entries = [...projects, ...experiments];
  const chosen = ['instinct-kitten', 'sbux-passwords', 'ocean-visitor', 'brain-bus']
    .map((id) => entries.find((item) => item.id === id))
    .filter((item): item is Entry => !!item);
  return (
    <section id="featured" className="folio-section featured">
      <div className="folio-heading">
        <h2>
          Selected
          <span className="eyes" aria-hidden="true" />
        </h2>
        <button className="all-work" onClick={onAll}>
          全部作品 <ArrowRight size={21} />
        </button>
      </div>
      <div className="work-grid">
        {(chosen.length ? chosen : entries.slice(0, 4)).map((item) => (
          <article key={item.id}>
            <EntryLink item={item} onSelect={onSelectProject} large />
          </article>
        ))}
      </div>
    </section>
  );
}

interface WorkSectionProps {
  onSelectProject: OpenItem;
  activeTag: string | null;
  clearTag: () => void;
}

const categories = ['全部', '商业项目', '学生作业'] as const;
const posterIds = ['instinct-kitten', 'sbux-passwords', 'ocean-visitor', 'white-rabbit'];

export function WorkSection({ onSelectProject, activeTag, clearTag }: WorkSectionProps) {
  const { projects, isAdminMode, deleteProject } = usePortfolio();
  const [category, setCategory] = useState<(typeof categories)[number]>('全部');
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const filtered = projects.filter(
    (p) => (category === '全部' || p.category === category) && (!activeTag || p.tags.includes(activeTag))
  );
  const hasPoster = (p: ProjectItem) =>
    posterIds.includes(p.id) || p.coverImage || p.mediaItems?.some((frame) => frame.type === 'image');
  const covers = filtered.filter(hasPoster);
  const list = filtered.filter((p) => !hasPoster(p));

  async function remove(project: ProjectItem) {
    if (!window.confirm('确认删除《' + project.title + '》？')) return;
    if (!(await deleteProject(project.id))) window.alert('删除失败，请稍后再试。');
  }

  function entry(project: ProjectItem, large: boolean) {
    return (
      <article key={project.id}>
        <EntryLink item={project} onSelect={onSelectProject} large={large} />
        {isAdminMode && (
          <div className="work-tools">
            <button aria-label="编辑项目" onClick={() => setEditing(project)}>
              <Edit3 size={17} />
            </button>
            <button aria-label="删除项目" onClick={() => remove(project)}>
              <Trash2 size={17} />
            </button>
          </div>
        )}
      </article>
    );
  }

  return (
    <section id="work" className="folio-section">
      <div className="folio-heading">
        <h1>
          Work<span>.</span>
        </h1>
        <div className="work-filters">
          {activeTag && (
            <button onClick={clearTag}>
              #{activeTag} <X size={15} />
            </button>
          )}
          {categories.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} aria-pressed={cat === category}>
              {cat}
            </button>
          ))}
        </div>
      </div>
      <AdminControlBar section="work" />
      {!!covers.length && <div className="work-grid">{covers.map((p) => entry(p, true))}</div>}
      {!!list.length && <div className="work-list">{list.map((p) => entry(p, false))}</div>}
      {!filtered.length && (
        <button
          className="all-work"
          onClick={() => {
            setCategory('全部');
            clearTag();
          }}
        >
          查看全部作品 <ArrowRight />
        </button>
      )}
      {editing && (
        <ProjectEditModal isOpen onClose={() => setEditing(null)} editType="project" initialItem={editing} />
      )}
    </section>
  );
}
