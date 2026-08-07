import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { EasterEggItem } from '../types';
import { X, Plus, Edit2, Trash2, RotateCcw, Check, Sparkles } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface EmojiEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_EMOJIS = ['🐍', '🎨', '📍', '🎧', '🚀', '☕', '💡', '🎮', '📚', '🌟', '🧩', '🍕', '🐱', '🔮'];

export const EmojiEditModal: React.FC<EmojiEditModalProps> = ({ isOpen, onClose }) => {
  const { easterEggs, saveEasterEgg, deleteEasterEgg, resetEasterEggs } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [emoji, setEmoji] = useState('🌟');
  const [title, setTitle] = useState('');
  const [highlight, setHighlight] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleStartEdit = (item: EasterEggItem) => {
    playClickSound();
    setEditingId(item.id);
    setEmoji(item.emoji);
    setTitle(item.title);
    setHighlight(item.highlight);
    setErrorMsg('');
  };

  const handleCancelEdit = () => {
    playClickSound();
    setEditingId(null);
    setEmoji('🌟');
    setTitle('');
    setHighlight('');
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('请填写彩蛋标题（例如：彩蛋：爱吃的甜品）');
      return;
    }
    if (!highlight.trim()) {
      setErrorMsg('请填写彩蛋文案（例如：林克檑最喜欢的甜品是蛋挞）');
      return;
    }

    const newItem: EasterEggItem = {
      id: editingId || `easter-egg-${Date.now()}`,
      emoji: emoji || '🌟',
      title: title.trim(),
      category: 'EASTER EGG',
      highlight: highlight.trim(),
    };

    await saveEasterEgg(newItem);
    playClickSound();
    handleCancelEdit();
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (window.confirm(`确定要删除彩蛋【${itemTitle}】吗？`)) {
      playClickSound();
      await deleteEasterEgg(id);
      if (editingId === id) {
        handleCancelEdit();
      }
    }
  };

  const handleReset = async () => {
    if (window.confirm('确定要恢复初始 4 个默认彩蛋 Emoji 吗？')) {
      playClickSound();
      await resetEasterEggs();
      handleCancelEdit();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-[#E5E5E0]">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#111111] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8ACE00] text-[#111111] flex items-center justify-center font-bold text-lg">
              ✨
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                <span>管理首页彩蛋 Emoji</span>
              </h3>
              <p className="text-xs text-gray-400 font-mono">
                管理首页小蛇吃到时弹出的彩蛋与隐藏特质
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Form Section */}
          <form onSubmit={handleSubmit} className="p-4 bg-[#F9F9F6] rounded-xl border border-[#E5E5E0] space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#8ACE00]" />
                <span>{editingId ? '编辑彩蛋 Emoji' : '新增彩蛋 Emoji'}</span>
              </h4>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs font-mono text-gray-500 hover:text-[#111111] underline cursor-pointer"
                >
                  取消编辑
                </button>
              )}
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-red-50 text-red-600 text-xs rounded-lg font-mono">
                {errorMsg}
              </div>
            )}

            {/* Emoji Selection */}
            <div>
              <label className="block text-xs font-mono font-bold text-gray-700 mb-1.5">
                选择或输入 Emoji 图标
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  className="w-14 h-10 text-center text-xl bg-white border border-[#E5E5E0] rounded-lg focus:outline-none focus:border-[#8ACE00] font-bold"
                  maxLength={4}
                  required
                />
                <div className="flex flex-wrap gap-1">
                  {QUICK_EMOJIS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setEmoji(item)}
                      className={`w-8 h-8 rounded-md text-base flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                        emoji === item ? 'bg-[#8ACE00]/30 border border-[#8ACE00]' : 'bg-white border border-[#E5E5E0]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-mono font-bold text-gray-700 mb-1">
                彩蛋标题
              </label>
              <input
                type="text"
                placeholder="例如：彩蛋：喜爱运动"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0] rounded-lg focus:outline-none focus:border-[#8ACE00] font-mono text-[#111111]"
                required
              />
            </div>

            {/* Content / Highlight */}
            <div>
              <label className="block text-xs font-mono font-bold text-gray-700 mb-1">
                彩蛋文案内容
              </label>
              <textarea
                rows={2}
                placeholder="例如：林克檑每周都去打羽毛球和徒步"
                value={highlight}
                onChange={(e) => setHighlight(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0] rounded-lg focus:outline-none focus:border-[#8ACE00] font-mono text-[#111111] resize-none"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingId ? '保存修改' : '确认添加 Emoji'}</span>
            </button>
          </form>

          {/* List of Existing Emojis */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-500">
                当前彩蛋列表 ({easterEggs.length})
              </h4>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-mono text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 cursor-pointer"
                title="重置为默认4个彩蛋"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>恢复默认</span>
              </button>
            </div>

            {easterEggs.length === 0 ? (
              <p className="text-xs font-mono text-gray-400 text-center py-6">
                暂无彩蛋 Emoji，可使用上方表单添加。
              </p>
            ) : (
              <div className="space-y-2">
                {easterEggs.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      editingId === item.id
                        ? 'bg-[#8ACE00]/10 border-[#8ACE00]'
                        : 'bg-white border-[#E5E5E0] hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-lg bg-[#F5F5F0] border border-[#E5E5E0] flex items-center justify-center text-xl shrink-0">
                        {item.emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#111111] truncate">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 truncate mt-0.5">
                          {item.highlight}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="p-1.5 text-gray-500 hover:text-[#111111] hover:bg-[#F5F5F0] rounded-md transition-colors cursor-pointer"
                        title="编辑"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F9F9F6] border-t border-[#E5E5E0] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#111111] hover:bg-gray-800 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
          >
            完成关闭
          </button>
        </div>
      </div>
    </div>
  );
};
