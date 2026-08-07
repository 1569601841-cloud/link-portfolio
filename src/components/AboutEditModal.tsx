import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { AboutSummary, TimelineItem, SkillGroup } from '../types';
import { X, Save, Plus, Trash2, User, Award, Code2, CheckCircle2 } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface AboutEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutEditModal: React.FC<AboutEditModalProps> = ({ isOpen, onClose }) => {
  const { aboutSummary, timelineData, skillGroups, saveAboutSummary, saveTimelineData, saveSkillGroups } = usePortfolio();

  const [activeTab, setActiveTab] = useState<'summary' | 'timeline' | 'skills'>('summary');
  const [saved, setSaved] = useState(false);

  // Local Form States
  const [summary, setSummary] = useState<AboutSummary>(aboutSummary);
  const [timeline, setTimeline] = useState<TimelineItem[]>(timelineData);
  const [skills, setSkills] = useState<SkillGroup[]>(skillGroups);

  useEffect(() => {
    setSummary(aboutSummary);
    setTimeline(timelineData);
    setSkills(skillGroups);
  }, [aboutSummary, timelineData, skillGroups, isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();

    if (activeTab === 'summary') {
      await saveAboutSummary(summary);
    } else if (activeTab === 'timeline') {
      await saveTimelineData(timeline);
    } else if (activeTab === 'skills') {
      await saveSkillGroups(skills);
    }

    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  };

  // Timeline helpers
  const handleAddTimeline = () => {
    setTimeline([
      {
        period: '2026.09 - 2028.06',
        institution: '新经历 / 机构名称',
        role: '职位 / 角色',
        type: 'academic',
        highlights: ['重点经历描述 1', '重点经历描述 2'],
      },
      ...timeline,
    ]);
  };

  const handleRemoveTimeline = (index: number) => {
    setTimeline(timeline.filter((_, idx) => idx !== index));
  };

  const handleTimelineChange = (index: number, field: keyof TimelineItem, val: any) => {
    setTimeline(
      timeline.map((item, idx) => {
        if (idx === index) {
          return { ...item, [field]: val };
        }
        return item;
      })
    );
  };

  const handleTimelineHighlightsChange = (index: number, text: string) => {
    const list = text.split('\n').filter((line) => line.trim().length > 0);
    handleTimelineChange(index, 'highlights', list);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-[#F5F5F0] max-w-3xl w-full rounded-2xl border border-[#E5E5E0] shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#111111] text-white p-5 flex items-center justify-between border-b border-[#222222]">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#8ACE00]" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider">
              编辑履历与关于数据 (ABOUT & RESUME)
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
        <div className="flex border-b border-[#E5E5E0] bg-white px-6 pt-3 gap-2 font-mono text-xs font-bold">
          <button
            onClick={() => setActiveTab('summary')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'summary'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <User className="w-4 h-4" />
            <span>1. 个人概览与联系方式</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'timeline'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>2. 经历时间轴 ({timeline.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('skills')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'skills'
                ? 'border-[#8ACE00] text-[#111111]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>3. 核心技能矩阵</span>
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: SUMMARY */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1">姓名</label>
                  <input
                    type="text"
                    value={summary.name}
                    onChange={(e) => setSummary({ ...summary, name: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] font-bold focus:border-[#8ACE00] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1">头衔 / 身份</label>
                  <input
                    type="text"
                    value={summary.title}
                    onChange={(e) => setSummary({ ...summary, title: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] font-bold focus:border-[#8ACE00] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-gray-700 mb-1">个人总结 / Bio (支持多段)</label>
                <textarea
                  rows={4}
                  value={summary.bio}
                  onChange={(e) => setSummary({ ...summary, bio: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] leading-relaxed focus:border-[#8ACE00] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-gray-700 mb-1">
                  证件照 URL（留空则显示占位图）
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={summary.photoUrl || ''}
                    onChange={(e) => setSummary({ ...summary, photoUrl: e.target.value })}
                    placeholder="https://example.com/photo.jpg 或相对路径"
                    className="flex-1 px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] focus:border-[#8ACE00] focus:outline-none"
                  />
                  {summary.photoUrl && (
                    <div className="w-10 h-12 bg-[#F5F5F0] border border-[#E5E5E0] rounded overflow-hidden shrink-0">
                      <img src={summary.photoUrl} alt="预览" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-mono">
                  建议使用 1寸证件照比例（宽:高 ≈ 3:4），支持外部链接
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1">电话</label>
                  <input
                    type="text"
                    value={summary.phone}
                    onChange={(e) => setSummary({ ...summary, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] font-mono focus:border-[#8ACE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1">邮箱</label>
                  <input
                    type="text"
                    value={summary.email}
                    onChange={(e) => setSummary({ ...summary, email: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] font-mono focus:border-[#8ACE00] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1">现居地 / 常驻地</label>
                  <input
                    type="text"
                    value={summary.location}
                    onChange={(e) => setSummary({ ...summary, location: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] focus:border-[#8ACE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1">小红书 / 社交账号名称</label>
                  <input
                    type="text"
                    value={summary.social?.xiaohongshu || ''}
                    onChange={(e) =>
                      setSummary({
                        ...summary,
                        social: { ...summary.social, xiaohongshu: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm text-[#111111] focus:border-[#8ACE00] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E0]">
                <span className="text-xs font-mono font-bold text-gray-500 uppercase">
                  调整经历时间轴节点
                </span>
                <button
                  type="button"
                  onClick={handleAddTimeline}
                  className="px-3 py-1.5 bg-[#8ACE00] text-[#111111] font-mono text-xs font-bold rounded-lg hover:bg-[#7BB800] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增时间轴节点</span>
                </button>
              </div>

              <div className="space-y-4">
                {timeline.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-[#E5E5E0] space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveTimeline(idx)}
                      className="absolute top-3 right-3 p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="删除此节点"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">时间跨度</label>
                        <input
                          type="text"
                          value={item.period}
                          onChange={(e) => handleTimelineChange(idx, 'period', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-mono font-bold text-[#111111]"
                          placeholder="如: 2025.09 - 2028.06"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">机构 / 公司 / 学校</label>
                        <input
                          type="text"
                          value={item.institution}
                          onChange={(e) => handleTimelineChange(idx, 'institution', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                          placeholder="如: 北京师范大学"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">角色 / 身份</label>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) => handleTimelineChange(idx, 'role', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs font-bold text-[#111111]"
                          placeholder="如: 硕士 / 服务设计"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="text-xs font-mono font-bold text-gray-500">类型：</label>
                      <label className="flex items-center gap-1.5 text-xs font-mono cursor-pointer">
                        <input
                          type="radio"
                          name={`type_${idx}`}
                          checked={item.type === 'academic'}
                          onChange={() => handleTimelineChange(idx, 'type', 'academic')}
                          className="accent-[#8ACE00]"
                        />
                        <span>🎓 学术 / 教育</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-xs font-mono cursor-pointer">
                        <input
                          type="radio"
                          name={`type_${idx}`}
                          checked={item.type === 'career'}
                          onChange={() => handleTimelineChange(idx, 'type', 'career')}
                          className="accent-[#F59E0B]"
                        />
                        <span>💼 商业 / 工作</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-gray-500 mb-1">
                        亮点描述 (每行一项)
                      </label>
                      <textarea
                        rows={2}
                        value={item.highlights.join('\n')}
                        onChange={(e) => handleTimelineHighlightsChange(idx, e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-xs text-[#111111] leading-relaxed"
                        placeholder="每行输入一个要点"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <p className="text-xs font-mono text-gray-500">编辑技能分类与百分比展示：</p>
              {skills.map((group, gIdx) => (
                <div key={gIdx} className="bg-white p-4 rounded-xl border border-[#E5E5E0] space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E0]">
                    <input
                      type="text"
                      value={group.category}
                      onChange={(e) => {
                        const newSkills = [...skills];
                        newSkills[gIdx].category = e.target.value;
                        setSkills(newSkills);
                      }}
                      className="px-2 py-1 font-bold text-sm bg-[#F5F5F0] border border-[#E5E5E0] rounded text-[#111111]"
                    />
                  </div>

                  <div className="space-y-3">
                    {group.skills.map((sk, sIdx) => (
                      <div key={sIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center bg-[#F5F5F0] p-2.5 rounded-lg border border-[#E5E5E0]">
                        <input
                          type="text"
                          value={sk.name}
                          onChange={(e) => {
                            const newSkills = [...skills];
                            newSkills[gIdx].skills[sIdx].name = e.target.value;
                            setSkills(newSkills);
                          }}
                          className="px-2 py-1 text-xs font-bold bg-white border border-[#E5E5E0] rounded text-[#111111]"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={sk.level}
                            onChange={(e) => {
                              const newSkills = [...skills];
                              newSkills[gIdx].skills[sIdx].level = parseInt(e.target.value) || 0;
                              setSkills(newSkills);
                            }}
                            className="w-16 px-2 py-1 text-xs font-mono font-bold bg-white border border-[#E5E5E0] rounded text-[#111111]"
                          />
                          <span className="text-xs font-mono">% 掌握度</span>
                        </div>
                        <input
                          type="text"
                          value={sk.tags.join(', ')}
                          onChange={(e) => {
                            const newSkills = [...skills];
                            newSkills[gIdx].skills[sIdx].tags = e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean);
                            setSkills(newSkills);
                          }}
                          className="px-2 py-1 text-xs font-mono bg-white border border-[#E5E5E0] rounded text-[#111111]"
                          placeholder="标签 (英文逗号分隔)"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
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
            <button
              type="button"
              onClick={() => { playClickSound(); onClose(); }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >取消</button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-2 shadow-xs cursor-pointer"
            >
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
