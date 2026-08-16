import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { BookOpen, Brain, MessageSquare, Tag, ChevronDown, ChevronUp, Star, HelpCircle, Send, Plus, Trash2, CheckCircle2, UserCheck } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { AdminControlBar } from './AdminTopBanner';
import { MindEditModal } from './MindEditModal';
import { MindQuestion } from '../types';

interface MindSectionProps {
  onTagClick: (tag: string) => void;
  mindUnlocked: boolean;
}

export const MindSection: React.FC<MindSectionProps> = ({ onTagClick, mindUnlocked }) => {
  const {
    readingList,
    miniEssays,
    futureTags,
    questions,
    saveQuestion,
    deleteQuestion,
    addCommentToQuestion,
    isAdminMode,
  } = usePortfolio();

  const [expandedEssayId, setExpandedEssayId] = useState<string | null>(null);
  const [mindModalOpen, setMindModalOpen] = useState(false);

  // Active question comment states (which questions are expanded for comments)
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<string[]>([]);

  // Comment input state per question: { [questionId]: { author: string, content: string } }
  const [commentInputs, setCommentInputs] = useState<{ [qId: string]: { author: string; content: string } }>({});
  const [submittedMessage, setSubmittedMessage] = useState<{ [qId: string]: boolean }>({});

  // New Question modal or inline form state for Admin
  const [showAddQuestionForm, setShowAddQuestionForm] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionDesc, setNewQuestionDesc] = useState('');
  const [newQuestionCategory, setNewQuestionCategory] = useState('AIGC 与未来思考');

  const toggleQuestionExpand = (qId: string) => {
    playClickSound();
    setExpandedQuestionIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const handleCommentChange = (qId: string, field: 'author' | 'content', value: string) => {
    setCommentInputs((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] || { author: '', content: '' }),
        [field]: value,
      },
    }));
  };

  const handleSendComment = async (e: React.FormEvent, qId: string) => {
    e.preventDefault();
    const input = commentInputs[qId];
    if (!input || !input.content.trim()) return;

    playClickSound();
    await addCommentToQuestion(qId, input.author, input.content);

    // Clear input
    setCommentInputs((prev) => ({
      ...prev,
      [qId]: { author: '', content: '' },
    }));

    // Show feedback message
    setSubmittedMessage((prev) => ({ ...prev, [qId]: true }));
    setTimeout(() => {
      setSubmittedMessage((prev) => ({ ...prev, [qId]: false }));
    }, 3000);
  };

  const handleAddNewQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    playClickSound();
    const newQ: MindQuestion = {
      id: `q-${Date.now()}`,
      question: newQuestionText.trim(),
      description: newQuestionDesc.trim(),
      category: newQuestionCategory.trim() || '日常问题思考',
      createdAt: new Date().toLocaleDateString('zh-CN').replace(/\//g, '.'),
      comments: [],
    };

    await saveQuestion(newQ);
    setNewQuestionText('');
    setNewQuestionDesc('');
    setShowAddQuestionForm(false);
  };

  const handleDeleteQuestionClick = async (qId: string) => {
    if (confirm('确认删除这个思考问题及其所有留言吗？')) {
      playClickSound();
      await deleteQuestion(qId);
    }
  };

  if (!mindUnlocked) {
    return (
      <section id="mind" className="w-full py-16 sm:py-24 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24">
          <div className="mb-12 pb-6 border-b border-[#E5E5E0]">
            <h2 className="text-3xl sm:text-5xl font-black text-[#111111] tracking-tighter uppercase italic group/title cursor-default">
              MIND{' '}
              <span className="text-gray-400 font-serif not-italic text-lg sm:text-2xl inline-block overflow-hidden max-w-0 group-hover/title:max-w-xs transition-[max-width] duration-500 ease-out whitespace-nowrap align-bottom">
                所思、所见、所得
              </span>
            </h2>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#111111] text-white rounded-full font-mono text-xs font-bold uppercase tracking-widest mt-2">
              <Brain className="w-3.5 h-3.5 text-[#8ACE00]" />
              <span>03 / HIDDEN ZONE</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <span className="text-5xl">🚧</span>
            <p className="text-lg font-mono font-bold text-[#111111] uppercase tracking-widest">UNDER CONSTRUCTION</p>
            <p className="text-sm text-gray-500 font-sans">这个区域还在装修中，尚未开放…</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="mind" className="w-full py-16 sm:py-24 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24">
        {/* Section Title */}
        <div className="mb-12 pb-6 border-b border-[#E5E5E0]">
          <h2 className="text-3xl sm:text-5xl font-black text-[#111111] tracking-tighter uppercase italic group/title cursor-default">
            MIND{' '}
            <span className="text-gray-400 font-serif not-italic text-lg sm:text-2xl inline-block overflow-hidden max-w-0 group-hover/title:max-w-xs transition-[max-width] duration-500 ease-out whitespace-nowrap align-bottom">
              所思、所见、所得
            </span>
          </h2>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#111111] text-white rounded-full font-mono text-xs font-bold uppercase tracking-widest mt-2">
            <Brain className="w-3.5 h-3.5 text-[#8ACE00]" />
            <span>03 / HIDDEN ZONE</span>
          </div>
        </div>

        {/* Admin Management Toolbar */}
        <AdminControlBar section="mind" onOpenMindEdit={() => setMindModalOpen(true)} />

        {/* 1. MY QUESTION */}
        <div className="mb-16 bg-white p-6 sm:p-8 rounded-2xl border border-[#E5E5E0] shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E5E0]">
            <div className="flex items-center gap-2 text-lg sm:text-xl font-black text-[#111111] uppercase tracking-tight">
              <HelpCircle className="w-5 h-5 text-[#8ACE00]" />
              <span>MY QUESTION</span>
            </div>

            {isAdminMode && (
              <button
                onClick={() => {
                  playClickSound();
                  setShowAddQuestionForm(!showAddQuestionForm);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#8ACE00] text-[#111111] hover:bg-[#111111] hover:text-white rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>发布新疑问</span>
              </button>
            )}
          </div>

          {/* Admin Add New Question Form */}
          {showAddQuestionForm && (
            <form onSubmit={handleAddNewQuestion} className="mb-8 p-5 bg-[#FAFAFA] rounded-xl border border-[#8ACE00] space-y-4">
              <h4 className="text-xs font-mono font-bold uppercase text-[#111111] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#8ACE00]" /> 提出新的开放思考问题
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-gray-600 mb-1">问题分类标签</label>
                  <input
                    type="text"
                    value={newQuestionCategory}
                    onChange={(e) => setNewQuestionCategory(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-[#E5E5E0] rounded text-xs focus:border-[#111111] outline-none"
                    placeholder="如：AIGC 与未来设计"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-600 mb-1">核心问题 (必填)</label>
                  <input
                    type="text"
                    required
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-[#E5E5E0] rounded text-xs focus:border-[#111111] outline-none"
                    placeholder="例如：AI 会让未来的人类更有创意吗？"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono text-gray-600 mb-1">问题背景与延伸思考</label>
                <textarea
                  rows={2}
                  value={newQuestionDesc}
                  onChange={(e) => setNewQuestionDesc(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-[#E5E5E0] rounded text-xs focus:border-[#111111] outline-none"
                  placeholder="详细描述你的困惑或想要探讨的延伸背景..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuestionForm(false)}
                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs font-mono font-bold"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-1 bg-[#111111] text-white rounded text-xs font-mono font-bold hover:bg-[#8ACE00] hover:text-[#111111] transition-colors"
                >
                  确认发布问题
                </button>
              </div>
            </form>
          )}

          {/* Question Cards List */}
          <div className="space-y-4">
            {questions.map((q) => {
              const isExpanded = expandedQuestionIds.includes(q.id);
              const commentCount = q.comments ? q.comments.length : 0;
              const inputState = commentInputs[q.id] || { author: '', content: '' };
              const isSubmitted = submittedMessage[q.id];

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#E5E5E0] bg-[#FAFAFA] hover:border-[#8ACE00] transition-all overflow-hidden"
                >
                  {/* Collapsed Header Bar - Clickable to toggle expand */}
                  <div
                    onClick={() => toggleQuestionExpand(q.id)}
                    className="p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-white transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="text-base sm:text-lg font-bold text-[#111111] leading-snug flex items-baseline flex-wrap gap-2">
                        <span>{q.question}</span>
                        <span className="text-xs font-mono font-normal text-gray-400 shrink-0">
                          {q.createdAt}
                        </span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {commentCount > 0 && (
                        <span className="text-xs font-mono font-bold text-gray-400">
                          {commentCount}
                        </span>
                      )}
                      <MessageSquare
                        className={`w-5 h-5 transition-all ${
                          isExpanded
                            ? 'fill-[#8ACE00] text-[#8ACE00]'
                            : 'text-gray-400'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Expanded Content & Discussion Area */}
                  {isExpanded && (
                    <div className="px-5 pb-6 sm:px-6 border-t border-[#E5E5E0] bg-white pt-4 space-y-5">
                      {/* Description if present */}
                      {q.description && (
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-sans bg-[#FAFAFA] p-3.5 rounded-lg border border-[#E5E5E0]">
                          {q.description}
                        </p>
                      )}

                      {/* Admin Delete Action */}
                      {isAdminMode && (
                        <div className="flex justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQuestionClick(q.id);
                            }}
                            className="text-xs text-red-500 hover:text-red-700 font-mono font-bold flex items-center gap-1 cursor-pointer"
                            title="删除问题"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>删除此疑问</span>
                          </button>
                        </div>
                      )}

                      {/* Comments List */}
                      {q.comments && q.comments.length > 0 ? (
                        <div className="space-y-3">
                          <h4 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-wider">
                            已收到 {q.comments.length} 条观点留言：
                          </h4>
                          {q.comments.map((c) => (
                            <div
                              key={c.id}
                              className="p-3 bg-[#FAFAFA] rounded-lg border border-[#E5E5E0]"
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-[#8ACE00]" />
                                  <span className="text-xs font-mono font-bold text-[#111111]">
                                    {c.author}
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-gray-400">{c.createdAt}</span>
                              </div>
                              <p className="text-xs text-gray-800 leading-relaxed font-sans pl-5">
                                {c.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 bg-[#FAFAFA] rounded-lg text-center text-xs font-mono text-gray-400 italic">
                          暂无留言，欢迎留下第一条观点火花！
                        </div>
                      )}

                      {/* Comment Form */}
                      <form
                        onSubmit={(e) => handleSendComment(e, q.id)}
                        className="p-4 bg-[#FAFAFA] rounded-xl border border-[#E5E5E0] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-[#111111] flex items-center gap-1">
                            <Send className="w-3.5 h-3.5 text-[#8ACE00]" /> 参与回复与留言
                          </span>
                          {isSubmitted && (
                            <span className="text-xs font-mono text-[#659900] font-bold flex items-center gap-1 animate-fade-in">
                              <CheckCircle2 className="w-3.5 h-3.5" /> 留言发表成功！
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <input
                              type="text"
                              value={inputState.author}
                              onChange={(e) => handleCommentChange(q.id, 'author', e.target.value)}
                              placeholder="你的昵称 (选填)"
                              className="w-full px-3 py-1.5 bg-white border border-[#E5E5E0] rounded text-xs focus:border-[#111111] outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              required
                              value={inputState.content}
                              onChange={(e) => handleCommentChange(q.id, 'content', e.target.value)}
                              placeholder="输入你的观点或回复..."
                              className="w-full px-3 py-1.5 bg-white border border-[#E5E5E0] rounded text-xs focus:border-[#111111] outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="px-4 py-1.5 bg-[#111111] text-white hover:bg-[#8ACE00] hover:text-[#111111] rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>提交回复</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Reading List (正在读的书单) */}
        <div className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <BookOpen className="w-5 h-5 text-[#8ACE00]" />
            <h3 className="text-xl sm:text-2xl font-black text-[#111111] uppercase italic tracking-tight">
              Eaten Books / 正在读的书单
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {readingList.map((book) => (
              <div
                key={book.id}
                className="bg-white p-5 rounded-xl border border-[#E5E5E0] hover:border-[#8ACE00] shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9px] font-mono px-2 py-0.5 text-white font-bold uppercase tracking-wider bg-[#111111] rounded-full">
                      {book.tag}
                    </span>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3 h-3 ${star <= Math.round(book.rating) ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <h4 className="text-base font-black text-[#111111] leading-snug mb-1 uppercase">
                    {book.title}
                  </h4>
                  <p className="text-xs text-gray-500 font-mono font-semibold mb-3">
                    [作] {book.author}
                  </p>

                  <p className="text-xs text-gray-700 leading-relaxed mb-3 font-sans">
                    <strong className="text-[#111111] font-bold">核心启发：</strong>
                    {book.takeaway}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E5E0] text-[11px] text-gray-600 font-serif italic">
                  {book.quote}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Mini Essays (日常短文与思考) */}
        <div className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5 text-[#8ACE00]" />
            <h3 className="text-xl sm:text-2xl font-black text-[#111111] uppercase italic tracking-tight">
              Mini Essays / 日常短文与思考
            </h3>
          </div>

          <div className="space-y-4">
            {miniEssays.map((essay) => {
              const isExpanded = expandedEssayId === essay.id;
              return (
                <div
                  key={essay.id}
                  className="bg-white p-6 rounded-xl border border-[#E5E5E0] hover:border-[#8ACE00] shadow-xs hover:shadow-md transition-all duration-200"
                >
                  <div
                    onClick={() => {
                      playClickSound();
                      setExpandedEssayId(isExpanded ? null : essay.id);
                    }}
                    className="flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono text-[#111111] bg-[#8ACE00] px-2.5 py-0.5 font-bold uppercase rounded-full">
                          {essay.category}
                        </span>
                        <span className="text-xs font-mono text-gray-400">{essay.date}</span>
                      </div>
                      <h4 className="text-lg font-black text-[#111111] uppercase hover:text-[#659900] transition-colors">
                        {essay.title}
                      </h4>
                      <p className="text-xs text-gray-700 mt-2 leading-relaxed font-sans">
                        {essay.excerpt}
                      </p>
                    </div>

                    <button className="p-2 bg-[#FAFAFA] rounded-full border border-[#E5E5E0] text-[#111111] hover:bg-[#8ACE00] hover:border-[#8ACE00] transition-colors shrink-0">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>

                  {/* Expanded Full Content */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-[#E5E5E0] space-y-3 text-xs sm:text-sm text-gray-800 leading-relaxed font-sans">
                      {essay.fullContent.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}

                      <div className="pt-2 flex flex-wrap gap-2">
                        {essay.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-mono px-2.5 py-0.5 bg-[#FAFAFA] border border-[#E5E5E0] text-[#111111] font-bold rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Future Proofing Tags (预留扩充标签) */}
        <div className="bg-[#111111] text-white p-6 sm:p-8 rounded-2xl border border-[#111111] shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-5 h-5 text-[#8ACE00]" />
            <h4 className="text-base font-black font-mono uppercase tracking-tight text-white">
              脑回路扩展接口 (Future Proofing Tags)
            </h4>
          </div>
          <p className="text-xs text-gray-300 mb-4 font-mono">
            预留的项目与兴趣探索方向，正在持续连接中：
          </p>
          <div className="flex flex-wrap gap-2">
            {futureTags.map((ftag) => (
              <span
                key={ftag}
                className="px-3 py-1.5 bg-[#1A1A1A] text-[#8ACE00] border border-[#8ACE00]/60 text-xs font-mono font-bold rounded-lg uppercase"
              >
                {ftag}
              </span>
            ))}
          </div>
        </div>

        {/* Modal for editing Mind data */}
        <MindEditModal isOpen={mindModalOpen} onClose={() => setMindModalOpen(false)} />
      </div>
    </section>
  );
};
