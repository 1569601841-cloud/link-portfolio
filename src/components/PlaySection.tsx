import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Edit3, Heart, Send, Shuffle, Trash2, Wrench, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BRAIN_BUS_DOWNLOAD_URL, MIDNIGHT_ISLAND_LINK_AND_COVER } from '../data/experimentsData';
import { ExperimentItem, IdeaItem } from '../types';
import { ProjectEditModal } from './ProjectEditModal';
import { AdminControlBar } from './AdminTopBanner';
import './play.css';

const externalLinkLabels: Record<string, string> = {
  [BRAIN_BUS_DOWNLOAD_URL]: '去下载',
  [MIDNIGHT_ISLAND_LINK_AND_COVER.externalUrl]: '阅读条漫',
};

interface PlaySectionProps {
  onTagClick: (tag: string) => void;
  onSelectExperiment: (id: string) => void;
}

function PlayCover({ item }: { item: ExperimentItem }) {
  const [failedUrl, setFailedUrl] = useState('');
  const media = item.mediaItems?.[0];
  const url = item.coverImage || media?.url;
  const isVideo = !item.coverImage && media?.type === 'video';

  return (
    <div className="toy-cover" data-cover-id={item.id} aria-hidden="true">
      {url && failedUrl !== url ? (
        isVideo ? (
          <video src={url} muted playsInline preload="metadata" onError={() => setFailedUrl(url)} />
        ) : (
          <img src={url} alt={item.title} loading="lazy" onError={() => setFailedUrl(url)} />
        )
      ) : (
        <div className="toy-poster">
          <span>{item.heroHighlight || item.title}</span>
          <div className="toy-wave">
            {[13, 27, 66, 35, 18, 42, 74, 23, 14, 38, 27, 12, 24, 14, 8].map((height, i) => (
              <i key={i} style={{ height: height + '%', animationDelay: i * 42 + 'ms' }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PlayDialog({ title, close, children }: React.PropsWithChildren<{ title: string; close: () => void }>) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog className="play-dialog" ref={ref} onCancel={close} aria-label={title}>
      <div className="play-dialog-heading">
        <h2>{title}</h2>
        <button aria-label="关闭" onClick={close}><X size={23} /></button>
      </div>
      {children}
    </dialog>
  );
}

export const PlaySection: React.FC<PlaySectionProps> = ({ onSelectExperiment }) => {
  const { experiments, ideas, isAdminMode, saveIdea, deleteIdea, deleteExperiment } = usePortfolio();
  const [editingExp, setEditingExp] = useState<ExperimentItem | null>(null);
  const [deletingExp, setDeletingExp] = useState<ExperimentItem | null>(null);
  const [dialog, setDialog] = useState<'salvage' | 'drop' | 'manage' | null>(null);
  const [salvagedIdea, setSalvagedIdea] = useState<IdeaItem | null>(null);
  const [dropContent, setDropContent] = useState('');
  const [dropAuthor, setDropAuthor] = useState('');
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // A pending Firestore write can outlive the dialog that initiated it.
  const dialogVersion = useRef(0);
  const closeDialog = () => {
    dialogVersion.current += 1;
    setDialog(null);
    setError('');
  };

  const handleSalvage = () => {
    const pool = ideas.length > 1 ? ideas.filter(idea => idea.id !== salvagedIdea?.id) : ideas;
    dialogVersion.current += 1;
    setSalvagedIdea(pool[Math.floor(Math.random() * pool.length)] ?? null);
    setError('');
    setLiked(false);
    setDialog('salvage');
  };

  const handleDrop = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = dropContent.trim();
    if (!content || busy) return;
    const newIdea: IdeaItem = {
      id: `idea-${Date.now()}`,
      content,
      author: isAdminMode ? 'Link' : (dropAuthor.trim() || '匿名灵感'),
      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
      isFromAdmin: isAdminMode,
      likes: 0,
    };
    const version = dialogVersion.current;
    setBusy(true);
    const saved = await saveIdea(newIdea);
    setBusy(false);
    if (saved) {
      setDropContent(current => current === dropContent ? '' : current);
      setDropAuthor(current => current === dropAuthor ? '' : current);
    }
    if (version !== dialogVersion.current) return;
    if (!saved) {
      setError('投放失败，内容已保留，请稍后再试。');
      return;
    }
    closeDialog();
  };

  const likeIdea = async () => {
    if (!salvagedIdea || liked || busy) return;
    const updated = { ...salvagedIdea, likes: (salvagedIdea.likes || 0) + 1 };
    const version = dialogVersion.current;
    setBusy(true);
    const saved = await saveIdea(updated);
    setBusy(false);
    if (version !== dialogVersion.current) return;
    if (saved) {
      setLiked(true);
      setSalvagedIdea(updated);
    } else {
      setError('点赞暂时没有保存。');
    }
  };

  const editIdea = async (idea: IdeaItem) => {
    const content = window.prompt('编辑灵感', idea.content)?.trim();
    if (!content || content === idea.content) return;
    const updated = { ...idea, content };
    const version = dialogVersion.current;
    const saved = await saveIdea(updated);
    if (version !== dialogVersion.current) return;
    if (saved) {
      if (salvagedIdea?.id === idea.id) setSalvagedIdea(updated);
    } else {
      setError('编辑失败，请稍后再试。');
    }
  };

  const ideaControls = (idea: IdeaItem) => (
    <div className="play-actions">
      <button type="button" onClick={() => editIdea(idea)}>编辑</button>
      <button
        type="button"
        onClick={async () => {
          const version = dialogVersion.current;
          const deleted = await deleteIdea(idea.id);
          if (version !== dialogVersion.current) return;
          if (!deleted) {
            setError('删除失败，请稍后再试。');
          } else if (dialog === 'salvage') {
            closeDialog();
          }
        }}
      >删除</button>
    </div>
  );

  return (
    <section id="play" className="folio-section">
      <div className="folio-heading">
        <h1>Play<span>.</span></h1>
        <div className="play-actions">
          <button type="button" onClick={handleSalvage}><Shuffle size={17} /> 打捞 idea</button>
          <button type="button" onClick={() => setDialog('drop')}><Send size={17} /> 投放 idea</button>
          {isAdminMode && (
            <button type="button" onClick={() => setDialog('manage')}><Wrench size={17} /> 灵感管理</button>
          )}
        </div>
      </div>

      <AdminControlBar section="play" />
      <div className="play-shelf">
        {experiments.map((exp) => {
          const directExternal = exp.id === 'midnight-island' && exp.externalUrl;
          const action = directExternal ? (externalLinkLabels[exp.externalUrl!] ?? '阅读条漫') : '查看介绍';
          const body = (
            <>
              <PlayCover item={exp} />
              <div className="toy-label">
                <h2>{exp.title}</h2>
                <span>
                  {action}
                  {directExternal ? <ArrowUpRight size={19} /> : <ArrowRight size={19} />}
                </span>
              </div>
              <p>{exp.description}</p>
            </>
          );
          return (
            <article key={exp.id} className="toy" data-toy={exp.id}>
              {directExternal ? (
                <a className="toy-link" aria-label={`${exp.title}，${action}（新窗口）`} href={exp.externalUrl} target="_blank" rel="noopener noreferrer">
                  {body}
                </a>
              ) : (
                <button className="toy-link" aria-label={`${exp.title}，${action}`} type="button" onClick={() => onSelectExperiment(exp.id)}>
                  {body}
                </button>
              )}
              {isAdminMode && (
                <div className="toy-tools">
                  <button type="button" aria-label={`编辑${exp.title}`} onClick={() => setEditingExp(exp)}>
                    <Edit3 size={17} />
                  </button>
                  <button type="button" aria-label={`删除${exp.title}`} onClick={() => setDeletingExp(exp)}>
                    <Trash2 size={17} />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {dialog === 'salvage' && (
        <PlayDialog title="打捞 idea" close={closeDialog}>
          {salvagedIdea ? (
            <>
              <blockquote aria-live="polite">{salvagedIdea.content}</blockquote>
              <div className="play-dialog-row">
                <button type="button" className="play-submit" disabled={busy} onClick={handleSalvage}>
                  <Shuffle size={16} /> 再捞一次
                </button>
                {isAdminMode && ideaControls(salvagedIdea)}
                <button
                  type="button" className="play-heart" aria-label="点赞" aria-pressed={liked}
                  disabled={busy || liked} onClick={likeIdea}
                >
                  <Heart size={20} fill={liked ? 'currentColor' : 'none'} /> {salvagedIdea.likes || 0}
                </button>
              </div>
            </>
          ) : (
            <button className="play-submit" onClick={() => setDialog('drop')}>灵感库还是空的，投放一个吧！</button>
          )}
          {error && <p role="alert">{error}</p>}
        </PlayDialog>
      )}

      {(dialog === 'drop' || (isAdminMode && dialog === 'manage')) && (
        <PlayDialog title={dialog === 'drop' ? '投放 idea' : `灵感库管理 (${ideas.length})`} close={closeDialog}>
          {dialog === 'drop' && (
            <form onSubmit={handleDrop}>
              <label>
                灵感内容
                <textarea
                  required rows={3} maxLength={300} disabled={busy} value={dropContent}
                  onChange={e => setDropContent(e.target.value)} placeholder="写下一句话灵感…"
                />
              </label>
              {!isAdminMode && (
                <label>
                  你的署名
                  <input disabled={busy} value={dropAuthor} onChange={e => setDropAuthor(e.target.value)} placeholder="匿名灵感" />
                </label>
              )}
              <button className="play-submit" type="submit" disabled={busy || !dropContent.trim()}>
                <Send size={16} /> {busy ? '投放中…' : '投放'}
              </button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
          {isAdminMode && (
            <ul className="play-idea-list">
              {ideas.length === 0 && <li>还没有灵感，去投放一个吧</li>}
              {ideas.map(idea => (
                <li key={idea.id}>
                  <div>
                    <p>{idea.content}</p>
                    <small>{idea.author} · {idea.createdAt}</small>
                  </div>
                  {ideaControls(idea)}
                </li>
              ))}
            </ul>
          )}
        </PlayDialog>
      )}

      {editingExp && (
        <ProjectEditModal isOpen onClose={() => setEditingExp(null)} editType="experiment" initialItem={editingExp} />
      )}
      {deletingExp && (
        <PlayDialog title="确认删除实验？" close={() => setDeletingExp(null)}>
          <p>您确定要删除实验《{deletingExp.title}》吗？此操作将立即生效。</p>
          <div className="play-dialog-row">
            <button type="button" onClick={() => setDeletingExp(null)}>取消</button>
            <button type="button" className="play-submit" onClick={() => {
              deleteExperiment(deletingExp.id);
              setDeletingExp(null);
            }}>确认删除</button>
          </div>
        </PlayDialog>
      )}
    </section>
  );
};
