import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown, Pencil, Play, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ExperimentItem, ProjectItem, PortfolioLink } from '../types';
import { ProjectEditModal } from './ProjectEditModal';
import { CaseBlock, readCaseLayout } from './caseLayout';
import './case.css';

interface ProjectModalProps {
  projectId: string | null;
  onClose: () => void;
  onTagClick: (tag: string) => void;
}

const coverTransition = { viewTransitionName: 'case-cover' };

function CaseBlocks({ blocks, title, cover }: { blocks: CaseBlock[]; title: string; cover?: CaseBlock }) {
  const [failed, setFailed] = useState<string[]>([]);
  const visible = blocks.filter(entry => entry.type === 'text' || !failed.includes(entry.url));
  const rows: CaseBlock[][] = [];

  for (const entry of visible) {
    const previous = rows.at(-1);
    if (entry.half && previous?.length === 1 && previous[0].half) previous.push(entry);
    else rows.push([entry]);
  }

  return rows.map(row => (
    <div className="case-row" key={row[0].id}>
      {row.map(entry => {
        if (entry.type === 'text') return <p key={entry.id}>{entry.text}</p>;
        const hideFailed = () => setFailed(urls => [...urls, entry.url]);
        return (
          <figure key={entry.id} style={entry === cover ? coverTransition : undefined}>
            {entry.type === 'video' ? (
              <video controls playsInline preload="metadata" src={entry.url} onError={hideFailed} aria-label={entry.alt || title} />
            ) : (
              <img src={entry.url} alt={entry.alt || title} onError={hideFailed} loading={entry === cover ? 'eager' : 'lazy'} />
            )}
            {entry.caption && <figcaption>{entry.caption}</figcaption>}
          </figure>
        );
      })}
    </div>
  ));
}

function CaseLink({ link }: { link: PortfolioLink }) {
  if (link.image) {
    const isVideo = /video|视频/i.test(link.label || '');
    return (
      <a className="case-link-card" href={link.url.trim()} target="_blank" rel="noopener noreferrer">
        <div className="case-link-media">
          <img src={link.image} loading="lazy" alt={link.label || ''} onError={e => { e.currentTarget.hidden = true; }} />
          {isVideo && (
            <span className="case-link-play" aria-hidden>
              <Play size={28} fill="currentColor" />
            </span>
          )}
        </div>
        <div className="case-link-bar">
          <span>{link.label || '查看链接'}</span>
          <span className="case-link-action">
            {isVideo ? '点击观看视频' : '查看详情'} <ArrowUpRight size={20} aria-hidden />
          </span>
        </div>
      </a>
    );
  }
  return (
    <a href={link.url.trim()} target="_blank" rel="noopener noreferrer">
      <span>{link.label || '查看链接'}</span>
      <ArrowUpRight size={20} aria-hidden />
    </a>
  );
}

function ProjectNotes({ project, onTagClick }: { project: ProjectItem; onTagClick: (tag: string) => void }) {
  const { background, impact, quote, tags, deliverables } = project;
  if (!background && !impact?.length && !deliverables?.length && !quote && !tags?.length) return null;
  return (
    <details className="case-notes">
      <summary>更多项目信息 <ChevronDown size={20} aria-hidden /></summary>
      <dl>
        {background && <><dt>项目背景</dt><dd>{background}</dd></>}
        {!!impact?.length && <><dt>项目成果</dt><dd>{impact.map((line, i) => <p key={i}>{line}</p>)}</dd></>}
        {!!deliverables?.length && <><dt>交付内容</dt><dd>{deliverables.join('、')}</dd></>}
        {quote && <><dt>项目金句</dt><dd>{quote}</dd></>}
        {!!tags?.length && (
          <>
            <dt>相关标签</dt>
            <dd className="case-tags">
              {tags.map(tag => <button key={tag} onClick={() => onTagClick(tag)}>#{tag}</button>)}
            </dd>
          </>
        )}
      </dl>
    </details>
  );
}

type ReaderProps = Pick<ProjectModalProps, 'onClose' | 'onTagClick'> & { item: ProjectItem | ExperimentItem };

function CaseReader({ item, onClose, onTagClick }: ReaderProps) {
  const { isAdminMode, deleteProject, deleteExperiment } = usePortfolio();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const reader = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const project = 'category' in item ? item : null;
  const blocks = readCaseLayout(item);
  if (!blocks.length && item.coverImage) {
    blocks.push({ id: 'cover', type: 'image', url: item.coverImage, alt: item.title });
  }
  const cover = blocks.find(entry => entry.type === 'image');
  const lead = blocks[0]?.type === 'image' && !blocks[0].half ? blocks[0] : null;
  const rest = lead ? blocks.slice(1) : blocks;
  const links = item.links?.filter(link => link.url?.trim()) ?? [];
  if ('externalUrl' in item && item.externalUrl && !links.some(link => link.url === item.externalUrl)) {
    links.unshift({ id: 'external', label: item.title, url: item.externalUrl });
  }
  const intro = 'category' in item ? item.summary : item.description;
  const [firstPart, ...restOfTitle] = item.title.split('：');
  const headline = firstPart;
  const subtitle = restOfTitle.join('：');
  const storyTitle = project?.heroTitle || (item.id === 'sbux-passwords' && project?.solution?.match(/如(“[^”]+”)/)?.[1]);
  const leadLink = !project ? links[0] : undefined;
  const restLinks = leadLink ? links.slice(1) : links;
  const featuredLinks = project ? restLinks.filter(link => link.image) : [];
  const bottomLinks = project ? restLinks.filter(link => !link.image) : restLinks;

  // A native modal keeps focus in the reader and makes the page underneath inert.
  useLayoutEffect(() => {
    const dialog = reader.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    dialog.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      root.style.overflow = overflow;
    };
  }, []);

  const deleteItem = async () => {
    if (!deleting) {
      setDeleting(true);
      return;
    }
    const removed = await (project ? deleteProject(item.id) : deleteExperiment(item.id));
    if (removed) onClose();
    else setDeleting(false);
  };

  return (
    <dialog
      ref={reader}
      className="case-reader"
      aria-labelledby="case-title"
      onCancel={event => {
        event.preventDefault();
        if (editing) setEditing(false);
        else onClose();
      }}
    >
      <div inert={editing}>
        <div className="case-toolbar">
          <button ref={closeButton} aria-label="返回列表" onClick={onClose}><ArrowLeft size={22} /> 返回</button>
          {isAdminMode && (
            <>
              <button onClick={() => setEditing(true)}><Pencil size={16} /> 编辑</button>
              <button onClick={deleteItem} onBlur={() => setDeleting(false)}><Trash2 size={16} /> {deleting ? '确认删除？' : '删除'}</button>
            </>
          )}
          <span>{'category' in item ? item.category : item.subtitle}</span>
        </div>

        <article className="case-sheet">
          <div className="case-credit">
            <time>{item.timeframe}</time>
            {project?.clientOrOrg && <span>{project.clientOrOrg}</span>}
          </div>
          <h1 id="case-title" aria-label={item.title} style={!cover ? coverTransition : undefined}>
            <span>
              {headline}
              <span className="case-face" aria-hidden="true">
                <svg viewBox="0 0 180 110">
                  <path d="M106 65 Q126 70 148 64 L166 71 M148 64 L162 51" fill="none" stroke="#fa503a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <ellipse cx="59" cy="55" rx="59" ry="54" fill="var(--lime)" />
                  <ellipse cx="55" cy="50" rx="8" ry="14" fill="black" />
                  <ellipse cx="89" cy="50" rx="8" ry="14" fill="black" />
                </svg>
              </span>
            </span>
            {subtitle && <small>{subtitle}</small>}
          </h1>
          {intro && <p className="case-intro">{intro}</p>}
          {leadLink && (
            <a className="case-demo" href={leadLink.url.trim()} target="_blank" rel="noopener noreferrer">
              {leadLink.label || '查看新版'} <ArrowUpRight size={18} aria-hidden />
            </a>
          )}

          {lead && <CaseBlocks blocks={[lead]} title={item.title} cover={cover} />}
          {project?.solution && (
            <div className="case-story">
              {storyTitle && <h2>{storyTitle}</h2>}
              <p>{project.solution}</p>
            </div>
          )}

          {featuredLinks.length > 0 && (
            <div className="case-links case-links-featured">
              {featuredLinks.map(link => <CaseLink key={link.id} link={link} />)}
            </div>
          )}

          {!project && blocks.length === 0 && item.heroHighlight && (
            <div className="case-story">
              {item.heroTitle && <h2>{item.heroTitle}</h2>}
              <p>{item.heroHighlight}</p>
            </div>
          )}
          <CaseBlocks blocks={rest} title={item.title} cover={cover} />
          {bottomLinks.length > 0 && (
            <div className="case-links">
              {bottomLinks.map(link => <CaseLink key={link.id} link={link} />)}
            </div>
          )}
          {project ? <ProjectNotes project={project} onTagClick={onTagClick} /> : (
            !!item.tags?.length && <p className="case-keywords">{item.tags.map(tag => '#' + tag).join('　')}</p>
          )}
        </article>
      </div>

      {editing && (
        <ProjectEditModal
          isOpen
          onClose={() => setEditing(false)}
          editType={project ? 'project' : 'experiment'}
          initialItem={item}
          onDeleted={onClose}
        />
      )}
    </dialog>
  );
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ projectId, onClose, onTagClick }) => {
  const { projects, experiments } = usePortfolio();
  if (!projectId) return null;
  const item = projects.find(p => p.id === projectId) ?? experiments.find(exp => exp.id === projectId);
  return item ? <CaseReader key={item.id} item={item} onClose={onClose} onTagClick={onTagClick} /> : null;
};
