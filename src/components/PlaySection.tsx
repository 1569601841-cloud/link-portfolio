import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { BRAIN_BUS_DOWNLOAD_URL, MIDNIGHT_ISLAND_LINK_AND_COVER } from '../data/experimentsData';
import { ExperimentItem, IdeaItem } from '../types';
import { Terminal, ChevronRight, Edit3, Trash2, Lightbulb, Send, Shuffle, X, Wrench, Heart, ArrowUpRight } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { ProjectEditModal } from './ProjectEditModal';
import { AdminControlBar } from './AdminTopBanner';

const externalLinkLabels: Record<string, string> = {
  [BRAIN_BUS_DOWNLOAD_URL]: '去下载',
  [MIDNIGHT_ISLAND_LINK_AND_COVER.externalUrl]: '阅读条漫',
};

interface PlaySectionProps {
  onTagClick: (tag: string) => void;
  onSelectExperiment: (id: string) => void;
}

export const PlaySection: React.FC<PlaySectionProps> = ({ onSelectExperiment }) => {
  const { experiments, ideas, isAdminMode, saveIdea, deleteIdea, deleteExperiment } = usePortfolio();
  const [editingExp, setEditingExp] = useState<ExperimentItem | null>(null);
  const [deletingExp, setDeletingExp] = useState<{ id: string; title: string } | null>(null);

  // Idea modals
  const [showSalvageModal, setShowSalvageModal] = useState(false);
  const [showDropModal, setShowDropModal] = useState(false);
  const [salvagedIdea, setSalvagedIdea] = useState<IdeaItem | null>(null);
  const [dropContent, setDropContent] = useState('');
  const [dropAuthor, setDropAuthor] = useState('');
  const [editingIdeaId, setEditingIdeaId] = useState<string | null>(null);
  const [editIdeaContent, setEditIdeaContent] = useState('');
  const [showIdeaManager, setShowIdeaManager] = useState(false);
  const [liked, setLiked] = useState(false);

  // Preload the first gallery image on card hover so the detail modal opens instantly
  const preloadFirstImage = (exp: ExperimentItem) => {
    const firstImage = exp.mediaItems?.find((m) => m.type === 'image');
    const url = firstImage?.url || exp.coverImage;
    if (!url) return;
    const img = new Image();
    img.src = url;
  };

  const handleSalvage = () => {
    playClickSound();
    if (ideas.length === 0) {
      alert('灵感库还是空的，先去投放几个idea吧！');
      return;
    }
    const randomIndex = Math.floor(Math.random() * ideas.length);
    setSalvagedIdea(ideas[randomIndex]);
    setEditingIdeaId(null);
    setLiked(false);
    setShowSalvageModal(true);
  };

  const handleDrop = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    const content = dropContent.trim();
    if (!content) return;
    const newIdea: IdeaItem = {
      id: `idea-${Date.now()}`,
      content,
      author: isAdminMode ? 'Link' : (dropAuthor.trim() || '匿名灵感'),
      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
      isFromAdmin: isAdminMode,
      likes: 0,
    };
    saveIdea(newIdea);
    setDropContent('');
    setDropAuthor('');
    setShowDropModal(false);
  };

  const handleEditClick = (e: React.MouseEvent, exp: ExperimentItem) => {
    e.stopPropagation();
    playClickSound();
    setEditingExp(exp);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    playClickSound();
    setDeletingExp({ id, title });
  };

  const confirmDeleteAction = () => {
    if (deletingExp) {
      deleteExperiment(deletingExp.id);
      setDeletingExp(null);
    }
  };

  return (
    <section id="play" className="w-full py-16 sm:py-24 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 pb-6 border-b border-[#E5E5E0] gap-4">
          <div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#111111] tracking-tighter uppercase italic group/title cursor-default">
              PLAY{' '}
              <span className="text-gray-400 font-serif not-italic text-lg sm:text-2xl inline-block overflow-hidden max-w-0 group-hover/title:max-w-xs transition-[max-width] duration-500 ease-out whitespace-nowrap align-bottom">
                我的各种尝试
              </span>
            </h2>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#111111] text-white rounded-full font-mono text-xs font-bold uppercase tracking-widest mt-2">
              <Terminal className="w-3.5 h-3.5 text-[#8ACE00]" />
              <span>02 / CREATIVE LAB</span>
            </div>
          </div>

          {/* Idea Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSalvage}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E0] bg-white px-3 py-1.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#111111] transition-all duration-200 hover:bg-[#8ACE00] hover:text-[#111111]"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>打捞idea</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setShowDropModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E0] bg-white px-3 py-1.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#111111] transition-all duration-200 hover:bg-[#8ACE00] hover:text-[#111111]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>投放idea</span>
            </button>
            {isAdminMode && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setShowIdeaManager(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#8ACE00] bg-[#8ACE00]/10 px-3 py-1.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#111111] transition-all duration-200 hover:bg-[#8ACE00]"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>灵感管理</span>
              </button>
            )}
          </div>
        </div>

        {/* Admin Management Toolbar */}
        <AdminControlBar section="play" />

        {/* Experiments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {experiments.map((exp) => (
            <div
              key={exp.id}
              onClick={() => {
                playClickSound();
                if (exp.externalUrl) {
                  window.open(exp.externalUrl, '_blank', 'noopener,noreferrer');
                } else {
                  onSelectExperiment(exp.id);
                }
              }}
              onMouseEnter={() => preloadFirstImage(exp)}
              className="group bg-white rounded-xl border border-[#E5E5E0] hover:border-[#8ACE00] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden cursor-pointer relative"
            >
              {/* Admin Mode Quick Edit Buttons */}
              {isAdminMode && (
                <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-[#111111]/90 backdrop-blur-md p-1 rounded-lg border border-[#8ACE00]">
                  <button
                    onClick={(e) => handleEditClick(e, exp)}
                    className="px-2 py-1 bg-[#8ACE00] text-[#111111] font-mono font-bold text-[10px] rounded-md hover:bg-[#7BB800] transition-colors flex items-center gap-1"
                    title="编辑实验图文"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>编辑</span>
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(e, exp.id, exp.title)}
                    className="p-1 bg-red-600/80 text-white hover:bg-red-600 rounded-md transition-colors"
                    title="删除实验"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Cover Image or Emoji Placeholder Area */}
              <div className="w-full aspect-[16/9] bg-gradient-to-br from-[#F5F5F0] to-[#EAEAE0] border-b border-[#E5E5E0] relative flex items-center justify-center overflow-hidden group-hover:from-[#8ACE00]/15 group-hover:to-[#F5F5F0] transition-colors">
                {/* Emoji placeholder always visible behind image */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center p-4">
                  <span className="text-4xl select-none group-hover:scale-110 transition-transform duration-300">
                    {exp.emoji}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest bg-white/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-[#E5E5E0]">
                    EXPERIMENT COVER / 封面图位置
                  </span>
                </div>
                {/* Cover image on top, fades in when loaded */}
                {exp.coverImage ? (
                  <img
                    src={exp.coverImage}
                    alt={exp.title}
                    className="relative z-10 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
                    onLoad={e => { (e.target as HTMLImageElement).style.opacity = '1'; }}
                  />
                ) : exp.mediaItems && exp.mediaItems.length > 0 ? (
                  exp.mediaItems[0].type === 'video' ? (
                    <video
                      src={exp.mediaItems[0].url}
                      className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      preload="metadata"
                    />
                  ) : (
                    <img
                      src={exp.mediaItems[0].url}
                      alt={exp.title}
                      className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
                      onLoad={e => { (e.target as HTMLImageElement).style.opacity = '1'; }}
                    />
                  )
                ) : null}
              </div>

              {/* Card Content: Title & One-Sentence Summary */}
              <div className="p-6 flex flex-col justify-between flex-grow">
                <div>
                  <div className="text-[10px] font-mono text-[#659900] font-bold uppercase tracking-wider mb-2">
                    {exp.timeframe || '2026'} · {exp.subtitle || 'AIGC实验'}
                  </div>
                  <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#659900] transition-colors leading-snug">
                    {exp.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mt-2 font-sans">
                    {exp.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-[#F5F5F0] flex items-center justify-end gap-1.5 text-xs font-mono font-bold text-[#111111] group-hover:text-[#659900] transition-colors">
                  <span>{exp.externalUrl ? (externalLinkLabels[exp.externalUrl] ?? '去玩') : 'more'}</span>
                  {exp.externalUrl ? (
                    <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  ) : (
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Idea Manager Modal (Admin) */}
      {showIdeaManager && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white max-w-lg w-full max-h-[80vh] flex flex-col rounded-2xl border border-[#E5E5E0] shadow-2xl relative animate-scale-up">
            <div className="p-5 border-b border-[#E5E5E0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#8ACE00]" />
                <h3 className="font-mono text-sm font-bold uppercase tracking-wider">灵感库管理 ({ideas.length})</h3>
              </div>
              <button
                onClick={() => { playClickSound(); setShowIdeaManager(false); }}
                className="p-1.5 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-full transition-colors"
              ><X className="w-4 h-4" /></button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-2">
              {ideas.length === 0 ? (
                <p className="text-xs text-gray-400 font-mono text-center py-8">还没有灵感，去投放一个吧</p>
              ) : (
                ideas.map((idea) => (
                  <div key={idea.id} className="flex items-center gap-3 p-3 bg-[#F5F5F0] rounded-xl border border-[#E5E5E0] group">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${idea.isFromAdmin ? 'bg-[#8ACE00]' : 'bg-[#F59E0B]'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#111111]">{idea.content}</p>
                      <p className="text-[10px] font-mono text-gray-400">{idea.author} · {idea.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        onClick={() => {
                          const newContent = window.prompt('编辑灵感:', idea.content);
                          if (newContent && newContent.trim()) {
                            saveIdea({ ...idea, content: newContent.trim() });
                          }
                        }}
                        className="px-2 py-1 text-[10px] font-mono font-bold bg-white border border-[#E5E5E0] rounded-md hover:bg-[#F5F5F0]"
                      >编辑</button>
                      <button
                        onClick={() => deleteIdea(idea.id)}
                        className="px-2 py-1 text-[10px] font-mono font-bold bg-red-50 text-red-600 rounded-md hover:bg-red-100"
                      >删除</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Salvage Idea Modal */}
      {showSalvageModal && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-2xl border border-[#E5E5E0] shadow-2xl relative animate-scale-up">
            <button
              onClick={() => { playClickSound(); setShowSalvageModal(false); setEditingIdeaId(null); }}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-full transition-colors"
            ><X className="w-5 h-5" /></button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#8ACE00] rounded-xl flex items-center justify-center text-[#111111]">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#111111]">打捞idea</h3>
                <p className="text-xs text-gray-500 font-mono">随机捞到一个灵感碎片</p>
              </div>
            </div>

            {salvagedIdea && (
              <div className="p-5 bg-[#F5F5F0] rounded-xl border border-[#E5E5E0] mb-4">
                {editingIdeaId === salvagedIdea.id ? (
                  <input
                    type="text"
                    value={editIdeaContent}
                    onChange={(e) => setEditIdeaContent(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm font-bold text-[#111111] outline-hidden focus:border-[#8ACE00]"
                    autoFocus
                  />
                ) : (
                  <p className="text-lg font-bold text-[#111111] leading-relaxed">"{salvagedIdea.content}"</p>
                )}
                <div className="flex items-center justify-between mt-3">
                  {isAdminMode ? (
                    <div className="flex items-center gap-1.5">
                      {editingIdeaId === salvagedIdea?.id ? (
                        <button
                          onClick={() => {
                            const updated = { ...salvagedIdea, content: editIdeaContent.trim() || salvagedIdea.content };
                            saveIdea(updated);
                            setSalvagedIdea(updated);
                            setEditingIdeaId(null);
                          }}
                          className="px-2.5 py-1 bg-[#8ACE00] text-[#111111] font-mono text-[10px] font-bold rounded-md"
                        >保存</button>
                      ) : (
                        <button
                          onClick={() => { setEditingIdeaId(salvagedIdea!.id); setEditIdeaContent(salvagedIdea!.content); }}
                          className="px-2.5 py-1 bg-white border border-[#E5E5E0] text-[#111111] font-mono text-[10px] font-bold rounded-md hover:bg-[#F5F5F0]"
                        >编辑</button>
                      )}
                      <button
                        onClick={() => { deleteIdea(salvagedIdea!.id); setShowSalvageModal(false); setEditingIdeaId(null); }}
                        className="px-2.5 py-1 bg-red-50 text-red-600 font-mono text-[10px] font-bold rounded-md hover:bg-red-100"
                      >删除</button>
                    </div>
                  ) : <div />}
                  <button
                    type="button"
                    onClick={() => {
                      if (liked) return;
                      playClickSound();
                      setLiked(true);
                      const updated = { ...salvagedIdea!, likes: (salvagedIdea!.likes || 0) + 1 };
                      saveIdea(updated);
                      setSalvagedIdea(updated);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono text-[10px] font-bold transition-all ${
                      liked
                        ? 'bg-red-50 border-red-300 text-red-500'
                        : 'bg-white border-[#E5E5E0] text-[#111111] hover:bg-red-50 hover:border-red-300 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                    <span>{salvagedIdea?.likes || 0}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => { setEditingIdeaId(null); handleSalvage(); }}
                className="flex-1 py-2.5 bg-[#111111] hover:bg-[#8ACE00] hover:text-[#111111] text-white font-mono text-xs font-bold rounded-full transition-colors flex items-center justify-center gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>再捞一次</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drop Idea Modal */}
      {showDropModal && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-2xl border border-[#E5E5E0] shadow-2xl relative animate-scale-up">
            <button
              onClick={() => { playClickSound(); setShowDropModal(false); }}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-full transition-colors"
            ><X className="w-5 h-5" /></button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#8ACE00] rounded-xl flex items-center justify-center text-[#111111]">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#111111]">投放idea</h3>
                <p className="text-xs text-gray-500 font-mono">把你的灵感丢进来</p>
              </div>
            </div>

            <form onSubmit={handleDrop} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">灵感内容 *</label>
                <textarea
                  rows={3}
                  value={dropContent}
                  onChange={(e) => setDropContent(e.target.value)}
                  placeholder="写下一句话灵感..."
                  className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm text-[#111111] outline-hidden focus:border-[#8ACE00]"
                  required
                />
              </div>
              {!isAdminMode && (
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">你的署名</label>
                  <input
                    type="text"
                    value={dropAuthor}
                    onChange={(e) => setDropAuthor(e.target.value)}
                    placeholder="匿名灵感"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm text-[#111111] outline-hidden focus:border-[#8ACE00]"
                  />
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-full transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>投放</span>
              </button>
            </form>

            {/* Recent ideas list for admin */}
            {isAdminMode && (
              <div className="mt-6 pt-4 border-t border-[#E5E5E0]">
                <p className="text-[10px] font-mono font-bold text-gray-500 uppercase mb-2">全部灵感 ({ideas.length})</p>
                <div className="max-h-40 overflow-y-auto space-y-1.5">
                  {ideas.map((idea) => (
                    <div key={idea.id} className="flex items-center justify-between text-xs p-2 bg-[#F5F5F0] rounded-lg">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${idea.isFromAdmin ? 'bg-[#8ACE00]' : 'bg-[#F59E0B]'}`} />
                        <span className="truncate">{idea.content}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <span className="text-[10px] text-gray-400 font-mono">{idea.author}</span>
                        <button
                          onClick={() => deleteIdea(idea.id)}
                          className="text-[10px] text-red-400 hover:text-red-600 font-mono"
                        >×</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingExp && (
        <ProjectEditModal
          isOpen={!!editingExp}
          onClose={() => setEditingExp(null)}
          editType="experiment"
          initialItem={editingExp}
        />
      )}

      {/* Custom Delete Confirm Modal */}
      {deletingExp && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white max-w-sm w-full p-6 rounded-2xl border border-[#E5E5E0] shadow-2xl animate-scale-up space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center font-bold">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#111111] text-base">确认删除实验？</h4>
                <p className="text-xs text-gray-500 font-mono">DELETE CONFIRMATION</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 font-sans leading-relaxed">
              您确定要删除实验 <span className="font-bold text-[#111111]">《{deletingExp.title}》</span> 吗？此操作将立即生效。
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingExp(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={confirmDeleteAction}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
