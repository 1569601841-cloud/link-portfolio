import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { PortfolioLink } from '../types';
import { CheckCircle2, Quote, Edit3, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { ProjectEditModal } from './ProjectEditModal';
import { VesselFallDemo } from './VesselFallDemo';

interface ProjectModalProps {
  projectId: string | null;
  onClose: () => void;
  onTagClick: (tag: string) => void;
}

const MetaChip: React.FC<{ value: string; tip: string }> = ({ value, tip }) => (
  <span className="relative inline-block text-[10px] font-mono italic px-2.5 py-0.5 bg-[#F5F5F0] border border-[#E5E5E0] text-gray-400 rounded-full whitespace-nowrap cursor-default transition-colors duration-150 hover:bg-[#111111] hover:text-white hover:border-[#111111] group/tip">
    <span className="group-hover/tip:opacity-0 transition-opacity duration-150">{value}</span>
    <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150 whitespace-nowrap">{tip}</span>
  </span>
);

const LinkButton: React.FC<{ link: PortfolioLink }> = ({ link }) => {
  if (link.image) {
    return (
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block w-full max-w-xl mx-auto aspect-video rounded-xl overflow-hidden border border-[#E5E5E0] group shrink-0"
      >
        <img
          src={link.image}
          alt={link.label || '链接预览'}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
          <span className="w-14 h-14 bg-[#8ACE00] text-[#111111] rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
          </span>
        </div>
        {link.label && (
          <span className="absolute bottom-3 left-3 right-3 text-xs font-mono font-bold text-white truncate">{link.label}</span>
        )}
      </a>
    );
  }
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 bg-[#111111] text-white rounded-full hover:bg-[#8ACE00] hover:text-[#111111] transition-colors group"
    >
      <span className="w-7 h-7 bg-[#8ACE00] text-[#111111] rounded-full flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#111111] group-hover:text-white">
        <Play className="w-3.5 h-3.5 ml-0.5" fill="currentColor" />
      </span>
      <span className="text-xs font-mono font-bold">{link.label || '观看视频'}</span>
    </a>
  );
};

export const ProjectModal: React.FC<ProjectModalProps> = ({ projectId, onClose, onTagClick }) => {
  const { projects, experiments, isAdminMode, deleteProject, deleteExperiment } = usePortfolio();
  const [editingModalOpen, setEditingModalOpen] = useState(false);
  const [deletingConfirm, setDeletingConfirm] = useState(false);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [vesselFallOpen, setVesselFallOpen] = useState(false);

  if (!projectId) return null;

  // Search in projects first, then experiments
  const project = projects.find((p) => p.id === projectId);
  const experiment = experiments.find((e) => e.id === projectId);

  if (!project && !experiment) return null;

  const mediaItems = project?.mediaItems || [];

  const currentMedia = mediaItems[mediaIndex] || null;

  // Split "CLIENT x AGENCY" for the header meta chips
  const orgParts = (project?.clientOrOrg || '').split(' x ');
  const clientName = orgParts[0]?.trim() || '';
  const agencyName = orgParts[1]?.trim() || '';

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#1A1A1A]/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8 animate-fade-in"
        onClick={onClose}
      >
        {/* Outer wrapper: keeps exit button fixed outside on the right while modal card contents scroll */}
        <div
          className="relative max-w-4xl w-full max-h-[88vh] flex flex-col animate-scale-up"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top/Right External Actions (Fixed outside the card on the right on desktop with 90px gap, top-right on mobile) */}
          <div className="absolute -top-14 right-0 sm:top-0 sm:left-[calc(100%+90px)] z-30 flex sm:flex-col items-center gap-2.5">
            <button
              onClick={onClose}
              title="关闭 (Close)"
              className="w-10 h-10 bg-white hover:bg-[#8ACE00] text-[#111111] rounded-full flex items-center justify-center transition-all text-base font-mono font-bold shadow-lg cursor-pointer hover:scale-105 shrink-0"
            >
              ✕
            </button>

            {isAdminMode && (
              <>
                <button
                  onClick={() => {
                    playClickSound();
                    setEditingModalOpen(true);
                  }}
                  title="编辑"
                  className="px-3.5 py-2 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] rounded-full text-xs font-mono font-bold transition-all flex items-center gap-1 shadow-lg border border-[#8ACE00] cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">编辑</span>
                </button>

                <button
                  onClick={() => {
                    playClickSound();
                    if (deletingConfirm) {
                      if (project) deleteProject(project.id);
                      else if (experiment) deleteExperiment(experiment.id);
                      onClose();
                    } else {
                      setDeletingConfirm(true);
                    }
                  }}
                  title="删除"
                  className={`px-3.5 py-2 rounded-full text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer shadow-lg shrink-0 ${
                    deletingConfirm
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                  }`}
                >
                  <span>{deletingConfirm ? '确认删除？' : '删除'}</span>
                </button>
              </>
            )}
          </div>

          {/* Modal Container with Rounded Corners & Isolated Scrollbar */}
          <div className="bg-white w-full shadow-2xl border border-[#E5E5E0] rounded-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="p-6 sm:p-8 overflow-y-auto modal-scrollbar flex-1">
              {project ? (
                <div>
                  {/* Header Badge & Category */}
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E5E5E0] pr-2">
                    <span className="text-4xl p-2.5 bg-[#F5F5F0] rounded-xl border border-[#E5E5E0]">{project.emoji}</span>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-normal text-[#111111] uppercase">
                        {project.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <MetaChip value={project.timeframe} tip="TIME" />
                        <MetaChip value={project.category} tip="TYPE" />
                        {agencyName ? (
                          <>
                            <MetaChip value={clientName} tip="CLIENT" />
                            <MetaChip value={agencyName} tip="AGENCY" />
                          </>
                        ) : (
                          clientName && <MetaChip value={clientName} tip="CLIENT / AGENCY" />
                        )}
                      </div>
                    </div>
                  </div>

              {/* Media Gallery Slot */}
              {mediaItems.length > 0 ? (
                <div className="my-12">
                  <div className="w-full aspect-[4/3] bg-white rounded-xl relative flex items-center justify-center text-gray-400 overflow-hidden group/gallery">
                    {currentMedia?.type === 'video' ? (
                      <video
                        src={currentMedia.url}
                        controls
                        className="w-full h-full object-cover"
                        preload="metadata"
                      />
                    ) : (
                      <>
                        {currentMedia?.url !== loadedUrl && (
                          <div className="absolute inset-0 bg-gray-100 animate-pulse rounded-xl flex flex-col items-center justify-center gap-2">
                            <span className="text-4xl">{project.emoji}</span>
                            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">LOADING…</span>
                          </div>
                        )}
                        <img
                          src={currentMedia?.url}
                          alt={currentMedia?.alt || project.title}
                          className={`w-full h-full object-contain transition-opacity duration-500 ${currentMedia?.url === loadedUrl ? 'opacity-100' : 'opacity-0'}`}
                          onLoad={() => setLoadedUrl(currentMedia?.url || null)}
                        />
                      </>
                    )}

                    {mediaItems.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setMediaIndex((prev) => (prev > 0 ? prev - 1 : mediaItems.length - 1))}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/70 hover:bg-white/95 text-[#111111] flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-all duration-300 backdrop-blur-xs shadow-lg"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMediaIndex((prev) => (prev < mediaItems.length - 1 ? prev + 1 : 0))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/70 hover:bg-white/95 text-[#111111] flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-all duration-300 backdrop-blur-xs shadow-lg"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs text-white text-[10px] font-mono font-bold">
                          {mediaIndex + 1} / {mediaItems.length}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#F5F5F0] to-[#EAEAE0] rounded-xl border border-[#E5E5E0] mb-6 relative flex items-center justify-center text-gray-400 overflow-hidden">
                  <div className="text-center p-4">
                    <span className="text-5xl select-none block mb-2">{project.emoji}</span>
                    <span className="text-xs font-mono text-gray-400 uppercase tracking-widest bg-white/80 px-3 py-1 rounded-full border border-[#E5E5E0]">
                      PROJECT FULL COVER / 核心视觉图位置
                    </span>
                  </div>
                </div>
              )}

              {/* Related Links */}
              {project.links && project.links.length > 0 && (
                <div className="mb-12 flex flex-wrap gap-2">
                  {project.links.map((link) => (
                    <LinkButton key={link.id} link={link} />
                  ))}
                </div>
              )}

              {/* Background & Challenge */}
              <div className="mb-6 space-y-4">
                <div>
                  <h4 className="text-xs font-mono text-[#659900] font-bold uppercase tracking-widest mb-1">
                    📌 BACKGROUND & CHALLENGE / 痛点与背景
                  </h4>
                  <p className="text-xs sm:text-sm text-[#111111] leading-relaxed bg-[#F5F5F0] p-4 rounded-xl border border-[#E5E5E0] font-medium">
                    {project.background}
                  </p>
                </div>

                {/* Solution */}
                <div>
                  <h4 className="text-xs font-mono text-[#659900] font-bold uppercase tracking-widest mb-1">
                    💡 SOLUTION & BLUEPRINT / 创意策划与服务解法
                  </h4>
                  <p className="text-xs sm:text-sm text-[#111111] leading-relaxed bg-[#8ACE00]/10 p-4 rounded-xl border border-[#8ACE00]/30 font-medium">
                    {project.solution}
                  </p>
                </div>

                {/* Impact Metrics */}
                <div>
                  <h4 className="text-xs font-mono text-[#659900] font-bold uppercase tracking-widest mb-2">
                    📈 IMPACT & METRICS / 亮点成果与数据
                  </h4>
                  <div className="space-y-2">
                    {project.impact.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111111] font-medium">
                        <CheckCircle2 className="w-4 h-4 text-[#659900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deliverables */}
                {project.deliverables && project.deliverables.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono text-[#659900] font-bold uppercase tracking-widest mb-2">
                      📦 DELIVERABLES / 核心交付产出物
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {project.deliverables.map((d, idx) => (
                        <div key={idx} className="p-3 bg-[#F5F5F0] rounded-xl border border-[#E5E5E0] text-xs font-mono font-bold text-[#111111] flex items-center gap-2">
                          <span className="w-2 h-2 bg-[#8ACE00] rounded-full" />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quote */}
                {project.quote && (
                  <div className="p-4 bg-[#111111] text-white rounded-xl border border-[#111111] mt-6 shadow-md">
                    <Quote className="w-5 h-5 text-[#8ACE00] mb-1" />
                    <p className="text-xs sm:text-sm font-serif italic text-gray-200">
                      {project.quote}
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Tags */}
              <div className="pt-4 border-t border-[#E5E5E0] flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono font-bold px-3 py-1 bg-[#F5F5F0] text-[#111111] border border-[#E5E5E0] rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            /* Experiment Modal View */
            <div>
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E5E5E0] pr-2">
                <span className="text-4xl p-2.5 bg-[#F5F5F0] rounded-xl border border-[#E5E5E0]">{experiment?.emoji}</span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-normal text-[#111111] uppercase">
                    {experiment?.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <MetaChip value={experiment?.timeframe || '2026'} tip="TIME" />
                    <MetaChip value={experiment?.subtitle || 'AIGC / EXPERIMENT'} tip="TYPE" />
                  </div>
                </div>
              </div>

              {/* In-site interactive demo launcher */}
              {experiment?.demoType === 'vase_shatter' && (
                <div className="mb-6">
                  <button
                    onClick={() => { playClickSound(); setVesselFallOpen(true); }}
                    className="w-full py-4 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Play className="w-5 h-5" fill="currentColor" />
                    <span>点击 Po 一下 · 玩摔罐子</span>
                  </button>
                </div>
              )}

              {/* Experiment Media Gallery */}
              {(() => {
                const expMediaItems = experiment?.mediaItems || [];
                const expCurrentMedia = expMediaItems[mediaIndex] || expMediaItems[0] || null;

                return expMediaItems.length > 0 && expCurrentMedia ? (
                  <div className="my-12">
                    <div className="w-full aspect-[4/3] bg-white rounded-xl relative overflow-hidden group/gallery">
                      {expCurrentMedia.type === 'video' ? (
                        <video src={expCurrentMedia.url} controls className="w-full h-full object-cover" preload="metadata" />
                      ) : (
                        <>
                          {expCurrentMedia.url !== loadedUrl && (
                            <div className="absolute inset-0 bg-gray-100 animate-pulse rounded-xl flex flex-col items-center justify-center gap-2">
                              <span className="text-4xl">{experiment?.emoji}</span>
                              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">LOADING…</span>
                            </div>
                          )}
                          <img
                            src={expCurrentMedia.url}
                            alt={expCurrentMedia.alt || experiment?.title}
                            className={`w-full h-full object-contain transition-opacity duration-500 ${expCurrentMedia.url === loadedUrl ? 'opacity-100' : 'opacity-0'}`}
                            onLoad={() => setLoadedUrl(expCurrentMedia.url || null)}
                          />
                        </>
                      )}

                      {expMediaItems.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setMediaIndex((prev) => (prev > 0 ? prev - 1 : expMediaItems.length - 1))}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/70 hover:bg-white/95 text-[#111111] flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-all duration-300 backdrop-blur-xs shadow-lg"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setMediaIndex((prev) => (prev < expMediaItems.length - 1 ? prev + 1 : 0))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/70 hover:bg-white/95 text-[#111111] flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-all duration-300 backdrop-blur-xs shadow-lg"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs text-white text-[10px] font-mono font-bold">
                            {mediaIndex + 1} / {expMediaItems.length}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#F5F5F0] to-[#EAEAE0] rounded-xl border border-[#E5E5E0] mb-6 relative flex items-center justify-center text-gray-400 overflow-hidden">
                    <div className="text-center p-4">
                      <span className="text-5xl select-none block mb-2">{experiment?.emoji}</span>
                      <span className="text-xs font-mono text-gray-400 uppercase tracking-widest bg-white/80 px-3 py-1 rounded-full border border-[#E5E5E0]">
                        EXPERIMENT COVER / 实验展示图位置
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Related Links */}
              {experiment?.links && experiment.links.length > 0 && (
                <div className="mb-12 flex flex-wrap gap-2">
                  {experiment.links.map((link) => (
                    <LinkButton key={link.id} link={link} />
                  ))}
                </div>
              )}

              <p className="text-xs sm:text-sm text-[#111111] leading-relaxed mb-6 bg-[#F5F5F0] p-4 rounded-xl border border-[#E5E5E0] font-medium">
                {experiment?.description}
              </p>

              <div className="pt-4 border-t border-[#E5E5E0] flex flex-wrap gap-1.5">
                {experiment?.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono font-bold px-3 py-1 bg-[#F5F5F0] text-[#111111] border border-[#E5E5E0] rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>

      {/* Editing Modal */}
      {editingModalOpen && (
        <ProjectEditModal
          isOpen={editingModalOpen}
          onClose={() => setEditingModalOpen(false)}
          editType={project ? 'project' : 'experiment'}
          initialItem={project || experiment}
        />
      )}

      {/* Vessel Fall interactive demo overlay */}
      {vesselFallOpen && <VesselFallDemo onClose={() => setVesselFallOpen(false)} />}
    </>
  );
};
