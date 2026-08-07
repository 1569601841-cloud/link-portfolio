import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Wrench, Plus, Download, X } from 'lucide-react';
import { ProjectEditModal } from './ProjectEditModal';
import { JsonExportModal } from './JsonExportModal';
import { playClickSound } from '../utils/soundEffects';

interface AdminControlBarProps {
  section?: 'work' | 'play' | 'about' | 'mind';
  onOpenAboutEdit?: () => void;
  onOpenMindEdit?: () => void;
}

export const AdminControlBar: React.FC<AdminControlBarProps> = ({
  section = 'work',
  onOpenAboutEdit,
  onOpenMindEdit,
}) => {
  const { isAdminMode, setIsAdminMode } = usePortfolio();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editType, setEditType] = useState<'project' | 'experiment'>('project');
  const [exportModalOpen, setExportModalOpen] = useState(false);

  if (!isAdminMode) return null;

  const handleCreateProject = () => {
    playClickSound();
    setEditType('project');
    setEditModalOpen(true);
  };

  const handleCreateExperiment = () => {
    playClickSound();
    setEditType('experiment');
    setEditModalOpen(true);
  };

  const handleExitAdmin = () => {
    playClickSound();
    setIsAdminMode(false);
  };

  return (
    <>
      <div className="mb-8 p-3 bg-[#111111] text-white rounded-2xl border border-[#8ACE00] shadow-md flex flex-wrap items-center justify-between gap-3 font-mono text-xs animate-fade-in">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#8ACE00] animate-pulse" />
          <span className="text-[#8ACE00] uppercase tracking-wider font-bold text-[11px]">
            {section === 'work' && '项目管理'}
            {section === 'play' && '实验管理'}
            {section === 'about' && '履历管理'}
            {section === 'mind' && '隐藏区域'}
          </span>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          {section === 'work' && (
            <button
              onClick={handleCreateProject}
              className="px-3.5 py-1.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增</span>
            </button>
          )}

          {section === 'play' && (
            <button
              onClick={handleCreateExperiment}
              className="px-3.5 py-1.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增</span>
            </button>
          )}

          {section === 'about' && (
            <button
              onClick={() => {
                playClickSound();
                if (onOpenAboutEdit) onOpenAboutEdit();
              }}
              className="px-3.5 py-1.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>编辑</span>
            </button>
          )}

          {section === 'mind' && (
            <button
              onClick={() => {
                playClickSound();
                if (onOpenMindEdit) onOpenMindEdit();
              }}
              className="px-3.5 py-1.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>编辑问题、书单与短文</span>
            </button>
          )}

          {(section === 'work' || section === 'play') && (
            <button
              onClick={() => {
                playClickSound();
                setExportModalOpen(true);
              }}
              className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg transition-colors flex items-center gap-1.5 border border-white/20 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#8ACE00]" />
              <span>JSON 导出/备份</span>
            </button>
          )}

          <button
            onClick={handleExitAdmin}
            className="px-2.5 py-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-300 hover:text-white rounded-lg transition-colors flex items-center gap-1 border border-red-500/30 cursor-pointer"
            title="退出管理员模式"
          >
            <X className="w-3.5 h-3.5" />
            <span>退出管理</span>
          </button>
        </div>
      </div>

      {/* Project/Experiment Creation Modal */}
      <ProjectEditModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editType={editType}
        initialItem={null}
      />

      {/* Json Export/Import Modal */}
      <JsonExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />
    </>
  );
};

export const AdminTopBanner = AdminControlBar;
