import React, { useState, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectItem } from '../types';
import { ChevronRight, Briefcase, Edit3, Trash2 } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { ProjectEditModal } from './ProjectEditModal';
import { AdminControlBar } from './AdminTopBanner';

interface WorkSectionProps {
  onSelectProject: (id: string) => void;
  activeTag: string | null;
  onTagClick: (tag: string) => void;
}

export const WorkSection: React.FC<WorkSectionProps> = ({
  onSelectProject,
  activeTag,
  onTagClick
}) => {
  const { projects, isAdminMode, deleteProject } = usePortfolio();
  const [categoryFilter, setCategoryFilter] = useState<'全部' | '商业项目' | '学生作业'>('全部');

  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<{ id: string; title: string } | null>(null);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchCategory =
        categoryFilter === '全部' ? true : p.category === categoryFilter;
      const matchTag = activeTag ? p.tags.includes(activeTag) : true;
      return matchCategory && matchTag;
    });
  }, [projects, categoryFilter, activeTag]);

  const handleEditClick = (e: React.MouseEvent, project: ProjectItem) => {
    e.stopPropagation();
    playClickSound();
    setEditingProject(project);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    playClickSound();
    setDeletingItem({ id, title });
  };

  const confirmDeleteAction = () => {
    if (deletingItem) {
      deleteProject(deletingItem.id);
      setDeletingItem(null);
    }
  };

  // Preload the first gallery image on card hover so the detail modal opens instantly
  const preloadFirstImage = (project: ProjectItem) => {
    const firstImage = project.mediaItems?.find((m) => m.type === 'image');
    const url = firstImage?.url || project.coverImage;
    if (!url) return;
    const img = new Image();
    img.src = url;
  };

  return (
    <section id="work" className="w-full py-16 sm:py-24 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#E5E5E0] gap-6">
          <div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#111111] tracking-tighter uppercase italic group/title cursor-default">
              WORK{' '}
              <span className="text-gray-400 font-serif not-italic text-lg sm:text-2xl inline-block overflow-hidden max-w-0 group-hover/title:max-w-xs transition-[max-width] duration-500 ease-out whitespace-nowrap align-bottom">
                工作/学习中的产出
              </span>
            </h2>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#111111] text-white rounded-full font-mono text-xs font-bold uppercase tracking-widest mt-2">
              <Briefcase className="w-3.5 h-3.5 text-[#8ACE00]" />
              <span>01 / SELECTED WORKS</span>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex items-center gap-2 font-mono text-xs">
            {(['全部', '商业项目', '学生作业'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  playClickSound();
                  setCategoryFilter(cat);
                }}
                className={`inline-flex items-center justify-center rounded-full border px-3 py-1.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] transition-all duration-200 ${
                  categoryFilter === cat
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#E5E5E0] hover:bg-[#8ACE00] hover:text-[#111111]'
                }`}
              >
                {cat === '全部' ? 'ALL' : cat}
              </button>
            ))}
          </div>
        </div>


        {/* Admin Management Toolbar */}
        <AdminControlBar section="work" />

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => {
                playClickSound();
                onSelectProject(project.id);
              }}
              onMouseEnter={() => preloadFirstImage(project)}
              className="group bg-white rounded-xl border border-[#E5E5E0] hover:border-[#8ACE00] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden cursor-pointer relative"
            >
              {/* Admin Mode Quick Edit Buttons */}
              {isAdminMode && (
                <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-[#111111]/90 backdrop-blur-md p-1 rounded-lg border border-[#8ACE00]">
                  <button
                    onClick={(e) => handleEditClick(e, project)}
                    className="px-2 py-1 bg-[#8ACE00] text-[#111111] font-mono font-bold text-[10px] rounded-md hover:bg-[#7BB800] transition-colors flex items-center gap-1"
                    title="编辑图文内容"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>编辑</span>
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(e, project.id, project.title)}
                    className="p-1 bg-red-600/80 text-white hover:bg-red-600 rounded-md transition-colors"
                    title="删除项目"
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
                    {project.emoji}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest bg-white/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-[#E5E5E0]">
                    PROJECT COVER / 封面图位置
                  </span>
                </div>
                {/* Cover image on top, fades in when loaded */}
                {project.coverImage ? (
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
                    onLoad={e => { (e.target as HTMLImageElement).style.opacity = '1'; }}
                  />
                ) : project.mediaItems && project.mediaItems.length > 0 ? (
                  project.mediaItems[0].type === 'video' ? (
                    <video
                      src={project.mediaItems[0].url}
                      className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      preload="metadata"
                    />
                  ) : (
                    <img
                      src={project.mediaItems[0].url}
                      alt={project.title}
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
                    {project.timeframe} · {project.category}
                  </div>
                  <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#659900] transition-colors leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mt-2 font-sans">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-[#F5F5F0] flex items-center justify-end gap-1.5 text-xs font-mono font-bold text-[#111111] group-hover:text-[#659900] transition-colors">
                  <span>more</span>
                  <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {editingProject && (
        <ProjectEditModal
          isOpen={!!editingProject}
          onClose={() => setEditingProject(null)}
          editType="project"
          initialItem={editingProject}
        />
      )}

      {/* Custom Delete Confirm Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white max-w-sm w-full p-6 rounded-2xl border border-[#E5E5E0] shadow-2xl animate-scale-up space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center font-bold">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#111111] text-base">确认删除项目？</h4>
                <p className="text-xs text-gray-500 font-mono">DELETE CONFIRMATION</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 font-sans leading-relaxed">
              您确定要删除项目 <span className="font-bold text-[#111111]">《{deletingItem.title}》</span> 吗？此操作将立即生效。
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingItem(null)}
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
