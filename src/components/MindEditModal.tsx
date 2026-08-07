import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { BookItem, MiniEssay, MindQuestion } from '../types';
import { X, Save, Plus, Trash2, BookOpen, MessageSquare, Tag, HelpCircle, Brain, CheckCircle2 } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface MindEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MindEditModal: React.FC<MindEditModalProps> = ({ isOpen, onClose }) => {
  const {
    readingList,
    miniEssays,
    futureTags,
    questions,
    saveReadingList,
    saveMiniEssays,
    saveFutureTags,
    saveQuestion,
    deleteQuestion,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<'questions' | 'books' | 'essays' | 'tags'>('questions');
  const [saved, setSaved] = useState(false);

  // Local Form States
  const [books, setBooks] = useState<BookItem[]>(readingList);
  const [essays, setEssays] = useState<MiniEssay[]>(miniEssays);
  const [tags, setTags] = useState<string[]>(futureTags);
  const [localQuestions, setLocalQuestions] = useState<MindQuestion[]>(questions);

  useEffect(() => {
    setBooks(readingList);
    setEssays(miniEssays);
    setTags(futureTags);
    setLocalQuestions(questions);
  }, [readingList, miniEssays, futureTags, questions, isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();

    if (activeTab === 'books') {
      await saveReadingList(books);
    } else if (activeTab === 'essays') {
      await saveMiniEssays(essays);
    } else if (activeTab === 'tags') {
      await saveFutureTags(tags);
    }

    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  };

  // Helper for books
  const handleAddBook = () => {
    setBooks([
      {
        id: `book-${Date.now()}`,
        title: '《新推荐书单名称》',
        author: '作者名',
        coverColor: '#8ACE00',
        tag: '思维分类',
        rating: 5,
        takeaway: '核心启发观点一句话总结...',
        quote: '“书中印象最深刻的一句话或名言...”',
      },
      ...books,
    ]);
  };

  const handleRemoveBook = (id: string) => {
    setBooks(books.filter((b) => b.id !== id));
  };

  // Helper for essays
  const handleAddEssay = () => {
    setEssays([
      {
        id: `essay-${Date.now()}`,
        title: '新思考短文标题',
        date: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
        category: '日常思考',
        tags: ['思考', '创意'],
        excerpt: '短文摘要或摘要句...',
        fullContent: ['第一段正文内容...', '第二段正文内容...'],
      },
      ...essays,
    ]);
  };

  const handleRemoveEssay = (id: string) => {
    setEssays(essays.filter((e) => e.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-[#F5F5F0] max-w-3xl w-full rounded-2xl border border-[#E5E5E0] shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#111111] text-white p-5 flex items-center justify-between border-b border-[#222222]">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-[#8ACE00]" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider">
              编辑隐藏区域数据 (HIDDEN ZONE)
            </h3>
          </div>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#E5E5E0] bg-white px-6 pt-3 gap-2 font-mono text-xs font-bold flex-wrap">
          <button
            onClick={() => setActiveTab('questions')}
            className={`pb-3 px-3 flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'questions'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>1. 问题互动 ({localQuestions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('books')}
            className={`pb-3 px-3 flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'books'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>2. 书单 ({books.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('essays')}
            className={`pb-3 px-3 flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'essays'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>3. 日常短文 ({essays.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('tags')}
            className={`pb-3 px-3 flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'tags'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>4. 扩充标签</span>
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 2: BOOKS */}
          {activeTab === 'books' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E0]">
                <span className="text-xs font-mono font-bold text-gray-500 uppercase">
                  正在读的书单 (Eaten Books)
                </span>
                <button
                  type="button"
                  onClick={handleAddBook}
                  className="px-3 py-1.5 bg-[#8ACE00] text-[#111111] font-mono text-xs font-bold rounded-lg hover:bg-[#7BB800] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增书籍</span>
                </button>
              </div>

              <div className="space-y-4">
                {books.map((book, idx) => (
                  <div key={book.id} className="bg-white p-4 rounded-xl border border-[#E5E5E0] space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveBook(book.id)}
                      className="absolute top-3 right-3 p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="删除书籍"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">书名</label>
                        <input
                          type="text"
                          value={book.title}
                          onChange={(e) => {
                            const newB = [...books];
                            newB[idx].title = e.target.value;
                            setBooks(newB);
                          }}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">作者</label>
                        <input
                          type="text"
                          value={book.author}
                          onChange={(e) => {
                            const newB = [...books];
                            newB[idx].author = e.target.value;
                            setBooks(newB);
                          }}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">分类标签</label>
                        <input
                          type="text"
                          value={book.tag}
                          onChange={(e) => {
                            const newB = [...books];
                            newB[idx].tag = e.target.value;
                            setBooks(newB);
                          }}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">评分</label>
                        <div className="flex items-center gap-0.5">
                          {[0, 1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => {
                                const newB = [...books];
                                newB[idx].rating = star;
                                setBooks(newB);
                              }}
                              className={`text-sm transition-colors ${star <= book.rating ? 'text-[#F59E0B]' : 'text-gray-300'}`}
                            >★</button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">核心启发</label>
                      <textarea
                        rows={2}
                        value={book.takeaway}
                        onChange={(e) => {
                          const newB = [...books];
                          newB[idx].takeaway = e.target.value;
                          setBooks(newB);
                        }}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs text-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">精选名言 / 金句</label>
                      <input
                        type="text"
                        value={book.quote}
                        onChange={(e) => {
                          const newB = [...books];
                          newB[idx].quote = e.target.value;
                          setBooks(newB);
                        }}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-serif italic text-gray-800"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: ESSAYS */}
          {activeTab === 'essays' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E0]">
                <span className="text-xs font-mono font-bold text-gray-500 uppercase">
                  日常短文与思考 (Mini Essays)
                </span>
                <button
                  type="button"
                  onClick={handleAddEssay}
                  className="px-3 py-1.5 bg-[#8ACE00] text-[#111111] font-mono text-xs font-bold rounded-lg hover:bg-[#7BB800] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增短文</span>
                </button>
              </div>

              <div className="space-y-4">
                {essays.map((essay, idx) => (
                  <div key={essay.id} className="bg-white p-4 rounded-xl border border-[#E5E5E0] space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveEssay(essay.id)}
                      className="absolute top-3 right-3 p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="删除短文"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">标题</label>
                        <input
                          type="text"
                          value={essay.title}
                          onChange={(e) => {
                            const newE = [...essays];
                            newE[idx].title = e.target.value;
                            setEssays(newE);
                          }}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">日期 / 分类</label>
                        <div className="flex gap-1">
                          <input
                            type="text"
                            value={essay.date}
                            onChange={(e) => {
                              const newE = [...essays];
                              newE[idx].date = e.target.value;
                              setEssays(newE);
                            }}
                            className="w-1/2 px-2 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-mono text-[#111111]"
                          />
                          <input
                            type="text"
                            value={essay.category}
                            onChange={(e) => {
                              const newE = [...essays];
                              newE[idx].category = e.target.value;
                              setEssays(newE);
                            }}
                            className="w-1/2 px-2 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">摘要</label>
                      <input
                        type="text"
                        value={essay.excerpt}
                        onChange={(e) => {
                          const newE = [...essays];
                          newE[idx].excerpt = e.target.value;
                          setEssays(newE);
                        }}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs text-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">
                        展开正文 (每行或回车分段)
                      </label>
                      <textarea
                        rows={4}
                        value={essay.fullContent.join('\n\n')}
                        onChange={(e) => {
                          const newE = [...essays];
                          newE[idx].fullContent = e.target.value
                            .split('\n\n')
                            .map((p) => p.trim())
                            .filter(Boolean);
                          setEssays(newE);
                        }}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs text-[#111111] leading-relaxed font-sans"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 1: QUESTIONS */}
          {activeTab === 'questions' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E0]">
                <span className="text-xs font-mono font-bold text-gray-500 uppercase">问题互动管理</span>
                <button
                  type="button"
                  onClick={() => {
                    const newQ: MindQuestion = {
                      id: `q-${Date.now()}`,
                      question: '新问题',
                      description: '问题描述...',
                      category: '分类',
                      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
                      comments: [],
                    };
                    setLocalQuestions([newQ, ...localQuestions]);
                    saveQuestion(newQ);
                  }}
                  className="px-3 py-1.5 bg-[#8ACE00] text-[#111111] font-mono text-xs font-bold rounded-lg hover:bg-[#7BB800] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增问题</span>
                </button>
              </div>

              <div className="space-y-4">
                {localQuestions.map((q, idx) => (
                  <div key={q.id} className="bg-white p-4 rounded-xl border border-[#E5E5E0] space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('删除这个问题？')) {
                          deleteQuestion(q.id);
                          setLocalQuestions(localQuestions.filter((_, i) => i !== idx));
                        }
                      }}
                      className="absolute top-3 right-3 p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="删除问题"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">问题</label>
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) => {
                          const newQ = [...localQuestions];
                          newQ[idx] = { ...newQ[idx], question: e.target.value };
                          setLocalQuestions(newQ);
                        }}
                        onBlur={() => saveQuestion(localQuestions[idx])}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">描述</label>
                      <textarea
                        rows={2}
                        value={q.description || ''}
                        onChange={(e) => {
                          const newQ = [...localQuestions];
                          newQ[idx] = { ...newQ[idx], description: e.target.value };
                          setLocalQuestions(newQ);
                        }}
                        onBlur={() => saveQuestion(localQuestions[idx])}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs text-[#111111]"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">分类</label>
                        <input
                          type="text"
                          value={q.category || ''}
                          onChange={(e) => {
                            const newQ = [...localQuestions];
                            newQ[idx] = { ...newQ[idx], category: e.target.value };
                            setLocalQuestions(newQ);
                          }}
                          onBlur={() => saveQuestion(localQuestions[idx])}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">评论数</label>
                        <span className="px-2.5 py-1.5 text-xs font-mono text-gray-500">{q.comments?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: TAGS */}
          {activeTab === 'tags' && (
            <div className="space-y-4">
              <label className="block text-xs font-mono font-bold text-gray-700 mb-1">
                扩展接口标签 (以英文逗号分隔)
              </label>
              <textarea
                rows={4}
                value={tags.join(', ')}
                onChange={(e) => {
                  const list = e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean);
                  setTags(list);
                }}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] font-mono focus:border-[#8ACE00] focus:outline-none"
              />
            </div>
          )}

          {/* Action Bar */}
          {saved ? (
            <div className="pt-4 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-8 h-8 text-[#8ACE00]" />
                <span className="text-sm font-bold text-[#111111]">保存成功！已同步到云端</span>
              </div>
            </div>
          ) : (
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E5E5E0]">
            <button type="button" onClick={() => { playClickSound(); onClose(); }} className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer">取消</button>
            <button type="submit" className="px-6 py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-2 shadow-xs cursor-pointer">
              <Save className="w-4 h-4" />
              <span>保存更新到云端</span>
            </button>
          </div>
          )}
        </form>
      </div>
    </div>
  );
};
