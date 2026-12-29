import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectItem, ExperimentItem, ProjectMediaItem, PortfolioLink } from '../types';
import { CaseBlock, readCaseLayout, writeCaseLayout } from './caseLayout';
import { X, Save, Plus, Trash2, CheckCircle2, Upload } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { storage } from '../lib/firebase';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';

interface ProjectEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  editType: 'project' | 'experiment';
  initialItem?: ProjectItem | ExperimentItem | null;
  onDeleted?: () => void;
}

export const ProjectEditModal: React.FC<ProjectEditModalProps> = ({
  isOpen,
  onClose,
  editType,
  initialItem,
  onDeleted,
}) => {
  const { saveProject, saveExperiment, deleteProject, deleteExperiment } = usePortfolio();

  const [confirmDelete, setConfirmDelete] = useState(false);

  // Project Form State
  const [pId, setPId] = useState('');
  const [pTitle, setPTitle] = useState('');
  const [pCategory, setPCategory] = useState<'商业项目' | '学生作业'>('商业项目');
  const [pClient, setPClient] = useState('');
  const [pAgency, setPAgency] = useState('');
  const [pTimeframe, setPTimeframe] = useState('');
  const [pEmoji, setPEmoji] = useState('☕');
  const [pSummary, setPSummary] = useState('');
  const [pHeroTitle, setPHeroTitle] = useState('');
  const [pHeroHighlight, setPHeroHighlight] = useState('');
  const [pBackground, setPBackground] = useState('');
  const [pSolution, setPSolution] = useState('');
  const [pImpact, setPImpact] = useState<string[]>(['']);
  const [pDeliverables, setPDeliverables] = useState<string[]>(['']);
  const [pQuote, setPQuote] = useState('');
  const [pTags, setPTags] = useState('');
  const [pCoverImage, setPCoverImage] = useState('');
  const [blocks, setBlocks] = useState<CaseBlock[]>([]);

  // Experiment Form State
  const [eSubtitle, setESubtitle] = useState('');
  const [eTimeframe, setETimeframe] = useState('2026');
  const [eHeroTitle, setEHeroTitle] = useState('');
  const [eHeroHighlight, setEHeroHighlight] = useState('');
  const [eDescription, setEDescription] = useState('');
  const [links, setLinks] = useState<PortfolioLink[]>([]);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaUrlError, setMediaUrlError] = useState('');
  const MAX_IMAGE_UPLOAD_SIZE = 5 * 1024 * 1024; // 5MB

  useEffect(() => {
    if (initialItem) {
      setBlocks(readCaseLayout(initialItem));
      setPId(initialItem.id);
      setPTitle(initialItem.title || '');
      setPEmoji(initialItem.emoji || '💡');
      setPTags(initialItem.tags ? initialItem.tags.join(', ') : '');

      if ('category' in initialItem) {
        // Project
        const proj = initialItem as ProjectItem;
        setPCategory(proj.category || '商业项目');
        setPClient((proj.clientOrOrg || '').split(' x ')[0]?.trim() || '');
        setPAgency((proj.clientOrOrg || '').split(' x ')[1]?.trim() || '');
        setPTimeframe(proj.timeframe || '');
        setPSummary(proj.summary || '');
        setPHeroTitle(proj.heroTitle || '');
        setPHeroHighlight(proj.heroHighlight || '');
        setPBackground(proj.background || '');
        setPSolution(proj.solution || '');
        setPImpact(proj.impact && proj.impact.length > 0 ? proj.impact : ['']);
        setPDeliverables(proj.deliverables && proj.deliverables.length > 0 ? proj.deliverables : ['']);
        setPQuote(proj.quote || '');
        setPCoverImage(proj.coverImage || '');
        setLinks(proj.links && proj.links.length > 0 ? proj.links : []);
      } else {
        // Experiment
        const exp = initialItem as ExperimentItem;
        setESubtitle(exp.subtitle || '');
        setETimeframe(exp.timeframe || '2026');
        setEHeroTitle(exp.heroTitle || '');
        setEHeroHighlight(exp.heroHighlight || '');
        setEDescription(exp.description || '');
        setPCoverImage(exp.coverImage || '');
        setLinks(exp.links && exp.links.length > 0 ? exp.links : []);
      }
    } else {
      // New Item
      const newId = `item-${Date.now().toString(36)}`;
      setPId(newId);
      setPTitle('');
      setPCategory('商业项目');
      setPClient('');
      setPAgency('');
      setPTimeframe('2026');
      setPEmoji(editType === 'project' ? '🚀' : '🧪');
      setPSummary('');
      setPHeroTitle('');
      setPHeroHighlight('');
      setPBackground('');
      setPSolution('');
      setPImpact(['']);
      setPDeliverables(['']);
      setPQuote('');
      setPTags('商业策划, 品牌营销');
      setPCoverImage('');
      setBlocks([]);
      setESubtitle('AIGC 实验原型');
      setETimeframe('2026');
      setEHeroTitle('');
      setEHeroHighlight('');
      setEDescription('');
      setLinks([]);
    }
  }, [initialItem, editType, isOpen]);

  if (!isOpen) return null;

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = Array.from(e.target.files || []);
    if (!files.length) return;

    setIsUploadingMedia(true);
    setUploadProgress(0);
    setUploadError('');

    try {
      const uploadedItems: ProjectMediaItem[] = [];

      for (const file of files) {
        console.log('[Upload] Starting upload:', file.name, 'size:', file.size, 'type:', file.type);

        if (file.size > MAX_IMAGE_UPLOAD_SIZE) {
          throw new Error('图片过大，单张最大支持 5MB。请先压缩后再上传。');
        }

        const filePath = `projects/${pId || 'temp'}/${Date.now()}-${file.name}`;
        console.log('[Upload] Storage path:', filePath);

        const fileRef = ref(storage, filePath);
        const uploadTask = uploadBytesResumable(fileRef, file);

        // Wrap with a 30s timeout so we don't hang forever
        const UPLOAD_TIMEOUT = 30_000;
        const uploadResult = await new Promise<{ ref: typeof fileRef }>((resolve, reject) => {
          const timeout = setTimeout(() => {
            console.error('[Upload] Timed out after', UPLOAD_TIMEOUT, 'ms');
            reject(new Error('上传超时，请检查网络后重试'));
          }, UPLOAD_TIMEOUT);

          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const percentage = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
              console.log('[Upload] Progress:', percentage + '%', 'state:', snapshot.state);
              setUploadProgress(percentage);
            },
            (err) => {
              console.error('[Upload] Firebase error:', err);
              clearTimeout(timeout);
              reject(err);
            },
            () => {
              console.log('[Upload] Completed successfully');
              clearTimeout(timeout);
              resolve({ ref: uploadTask.snapshot.ref });
            }
          );
        });

        console.log('[Upload] Getting download URL...');
        const downloadUrl = await getDownloadURL(uploadResult.ref);
        console.log('[Upload] Download URL:', downloadUrl);

        const newItem: ProjectMediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          type: 'image',
          url: downloadUrl,
          alt: pTitle || '项目媒体',
        };

        uploadedItems.push(newItem);
      }

      if (uploadedItems.length > 0) {
        setBlocks((prev) => [...prev, ...uploadedItems]);
      }
    } catch (error) {
      console.error('[Upload] Failed:', error);
      const message = error instanceof Error ? error.message : '上传失败，请稍后再试。';
      setUploadError(message);
    } finally {
      setIsUploadingMedia(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const addMediaFromUrl = () => {
    const url = mediaUrlInput.trim();
    if (!url) {
      setMediaUrlError('请先粘贴图片或视频链接');
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      setMediaUrlError('请输入有效的网址');
      return;
    }

    if (!['https:', 'http:'].includes(parsed.protocol)) {
      setMediaUrlError('请使用 HTTPS 或 HTTP 链接');
      return;
    }
    const isVideo = /\.(mp4|webm|ogg|mov|m4v)$/i.test(parsed.pathname) || url.includes('video') || url.includes('youtu');
    const newItem: ProjectMediaItem = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: isVideo ? 'video' : 'image',
      url,
      alt: pTitle || '项目媒体',
    };

    setBlocks((prev) => [...prev, newItem]);
    setMediaUrlInput('');
    setMediaUrlError('');
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_UPLOAD_SIZE) {
      setUploadError('封面过大，单张最大支持 5MB。请先压缩后再上传。');
      return;
    }
    setIsUploadingMedia(true);
    setUploadError('');
    try {
      const filePath = `projects/${pId || 'temp'}/cover/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, filePath);
      await uploadBytesResumable(fileRef, file);
      const downloadUrl = await getDownloadURL(fileRef);
      setPCoverImage(downloadUrl);
    } catch (err) {
      console.error('[Upload] Cover image failed:', err);
      setUploadError('封面上传失败，请检查网络后重试');
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const moveBlock = (from: number, to: number) => {
    setBlocks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const addLink = () => {
    setLinks((prev) => [...prev, { id: `link-${Date.now()}`, url: '', label: '' }]);
  };

  const updateLink = (id: string, field: 'url' | 'label' | 'image', value: string) => {
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const removeLink = (id: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const handleLinkImageUpload = async (linkId: string, file: File) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_UPLOAD_SIZE) {
      setUploadError('背景图过大，单张最大支持 5MB。请先压缩后再上传。');
      return;
    }
    setIsUploadingMedia(true);
    setUploadError('');
    try {
      const filePath = `projects/${pId || 'temp'}/links/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, filePath);
      await uploadBytesResumable(fileRef, file);
      const downloadUrl = await getDownloadURL(fileRef);
      updateLink(linkId, 'image', downloadUrl);
    } catch (err) {
      console.error('[Upload] Link background image failed:', err);
      setUploadError('背景图上传失败，请检查网络后重试');
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();

    const tagArray = pTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const layout = writeCaseLayout(blocks);
    let ok = false;
    if (editType === 'project') {
      const projectData: ProjectItem = {
        ...(initialItem && 'category' in initialItem ? initialItem : {}),
        id: pId || `proj-${Date.now()}`,
        title: pTitle || '未命名项目',
        category: pCategory,
        clientOrOrg: [pClient.trim(), pAgency.trim()].filter(Boolean).join(' x ') || 'Link Studio',
        timeframe: pTimeframe || '2026',
        tags: tagArray.length > 0 ? tagArray : ['商业项目'],
        emoji: pEmoji || '☕',
        color: initialItem && 'category' in initialItem ? initialItem.color : '#8ACE00',
        summary: pSummary,
        heroTitle: pHeroTitle.trim() || undefined,
        heroHighlight: pHeroHighlight.trim() || undefined,
        background: pBackground,
        solution: pSolution,
        impact: pImpact.filter((i) => i.trim() !== ''),
        deliverables: pDeliverables.filter((d) => d.trim() !== ''),
        quote: pQuote,
        coverImage: pCoverImage || '',
        ...layout,
        links: links.filter((l) => l.url.trim() !== ''),
      };
      ok = await saveProject(projectData);
    } else {
      const original = initialItem && 'demoType' in initialItem ? initialItem : null;
      const expData: ExperimentItem = {
        ...original,
        id: pId || `exp-${Date.now()}`,
        title: pTitle || '未命名实验',
        subtitle: eSubtitle || 'AIGC 原型',
        timeframe: eTimeframe || '2026',
        heroTitle: eHeroTitle.trim() || undefined,
        heroHighlight: eHeroHighlight.trim() || undefined,
        tags: tagArray.length > 0 ? tagArray : ['AIGC实验'],
        description: eDescription,
        emoji: pEmoji || '🧪',
        techStack: original?.techStack ?? [],
        demoType: original?.demoType ?? 'voice_purifier',
        coverImage: pCoverImage || '',
        ...layout,
        links: links.filter((l) => l.url.trim() !== ''),
      };
      ok = await saveExperiment(expData);
    }

    if (ok) {
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 800);
    } else {
      setUploadError('保存失败，请检查网络后重试');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="relative max-w-2xl w-full max-h-[88vh] flex flex-col animate-scale-up"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* External Close Button */}
        <button
          onClick={() => {
            playClickSound();
            onClose();
          }}
          title="关闭"
          className="absolute top-3 right-3 z-30 w-11 h-11 bg-white hover:bg-[#8ACE00] text-[#111111] rounded-full flex items-center justify-center transition-all text-base font-mono font-bold shadow-lg cursor-pointer hover:scale-105 shrink-0"
        >
          ✕
        </button>

        <div className="bg-white w-full rounded-2xl border border-[#E5E5E0] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
          <div className="p-6 sm:p-8 overflow-y-auto modal-scrollbar flex-1">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E5E0]">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#659900]">
                  {initialItem ? 'EDIT MODE / 修改内容' : 'CREATE MODE / 添加新卡片'}
                </span>
                <h3 className="text-xl font-bold text-[#111111]">
                  {editType === 'project' ? '编辑项目内容 (Work)' : '编辑实验/原型 (Play)'}
                </h3>
              </div>
            </div>

        {savedSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 bg-[#8ACE00] text-[#111111] rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-[#111111]">保存成功！已同步更新数据</h4>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            {/* Basic Info Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1 flex items-center justify-between">
                  <span>图标 Emoji *</span>
                  <span className="text-[10px] text-[#659900] lowercase font-normal">首页游戏使用</span>
                </label>
                <input
                  type="text"
                  value={pEmoji}
                  onChange={(e) => setPEmoji(e.target.value)}
                  placeholder="☕"
                  className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm text-center font-bold outline-hidden focus:border-[#8ACE00]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                  项目名称 / Title *
                </label>
                <input
                  type="text"
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="例如：专星送“时空系列”外送特供创意策划"
                  className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                />
              </div>
            </div>

            {/* Type & Client/Agency */}
            {editType === 'project' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    类型 Type
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  >
                    <option value="商业项目">商业项目</option>
                    <option value="学生作业">学生作业</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    客户 Client（品牌方）
                  </label>
                  <input
                    type="text"
                    value={pClient}
                    onChange={(e) => setPClient(e.target.value)}
                    placeholder="如: 星巴克中国"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    广告公司 Agency
                  </label>
                  <input
                    type="text"
                    value={pAgency}
                    onChange={(e) => setPAgency(e.target.value)}
                    placeholder="如: 上海安知广告"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    时间 Timeframe
                  </label>
                  <input
                    type="text"
                    value={pTimeframe}
                    onChange={(e) => setPTimeframe(e.target.value)}
                    placeholder="2024.03 - 2024.08"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    时间 Timeframe
                  </label>
                  <input
                    type="text"
                    value={eTimeframe}
                    onChange={(e) => setETimeframe(e.target.value)}
                    placeholder="2024.06 - 2024.12"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1 flex items-center justify-between">
                    <span>创作类型 Type *</span>
                    <span className="text-[10px] text-gray-400 font-normal">卡片显示用</span>
                  </label>
                  <input
                    type="text"
                    value={eSubtitle}
                    onChange={(e) => setESubtitle(e.target.value)}
                    placeholder="如: 语气净化器"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>
              </div>
            )}

            {/* Cover Image Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-gray-700 uppercase">
                封面图 Cover（独立于内页展示图，不填则默认用第一张内页图）
              </label>
              <div className="flex items-center gap-3">
                {pCoverImage ? (
                  <img src={pCoverImage} alt="封面" className="w-24 h-16 rounded-lg object-cover border border-[#E5E5E0] bg-white" />
                ) : (
                  <span className="w-24 h-16 rounded-lg border border-dashed border-[#E5E5E0] flex items-center justify-center text-[10px] font-mono text-gray-400">无封面</span>
                )}
                <label className="cursor-pointer px-3 py-2 bg-[#F5F5F0] hover:bg-[#E5E5E0] text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 border border-[#E5E5E0]">
                  <Upload className="w-4 h-4 text-[#8ACE00]" />
                  <span>{isUploadingMedia ? '上传中…' : pCoverImage ? '更换封面' : '上传封面'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                </label>
                {pCoverImage && (
                  <button
                    type="button"
                    onClick={() => setPCoverImage('')}
                    className="text-[10px] font-mono text-red-500 hover:underline"
                  >
                    移除封面
                  </button>
                )}
              </div>
            </div>

            {/* Media Upload / URL */}
            <div className="space-y-3">
              <label className="block text-xs font-mono font-bold text-gray-700 uppercase">
                项目内页排版
              </label>
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={mediaUrlInput}
                    onChange={(e) => {
                      setMediaUrlInput(e.target.value);
                      if (mediaUrlError) setMediaUrlError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMediaFromUrl();
                      }
                    }}
                    placeholder="粘贴图片/视频链接，例如 https://...jpg"
                    className="flex-1 px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                  <button
                    type="button"
                    onClick={addMediaFromUrl}
                    className="px-4 py-2 bg-[#111111] hover:bg-[#222222] text-white font-mono text-xs font-bold rounded-lg transition-colors"
                  >
                    + 添加链接
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <label className="cursor-pointer px-4 py-2 bg-[#F5F5F0] hover:bg-[#E5E5E0] text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 border border-[#E5E5E0]">
                    <Upload className="w-4 h-4 text-[#8ACE00]" />
                    <span>{isUploadingMedia ? `上传中${uploadProgress > 0 ? ` ${uploadProgress}%` : ''}...` : '上传图片'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMediaUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-gray-500 font-mono">支持直接粘贴链接，也可以从本地上传图片（单张最大 5MB）</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBlocks(prev => [...prev, { type: 'text', id: `text-${Date.now()}-${prev.length}`, text: '' }])}
                className="text-sm font-bold underline underline-offset-4"
              >
                + 添加文字
              </button>
              <p className="text-xs text-gray-600 leading-relaxed">
                连续两项选择「半宽」即可并排展示。单独一项或手机上会自动铺满一行。视频请使用可播放的直链。
              </p>

              {(uploadError || mediaUrlError) && (
                <p className="text-xs font-mono text-red-600">{uploadError || mediaUrlError}</p>
              )}

              {blocks.map((item, index) => (
                <div key={item.id} className="rounded-lg border border-[#E5E5E0] p-3 space-y-2">
                  <div className="flex items-center gap-1.5 flex-wrap text-sm">
                    <span className="mr-auto">{index + 1} · {item.type === 'text' ? '文字' : item.type === 'video' ? '视频' : '图片'}</span>
                    <select
                      aria-label={`第${index + 1}项宽度`}
                      className="px-1 py-2 bg-[#F5F5F0] rounded"
                      value={item.half ? 'half' : 'full'}
                      onChange={e => {
                        const half = e.target.value === 'half';
                        setBlocks(prev => prev.map(block => block.id === item.id ? { ...block, half } : block));
                      }}
                    >
                      <option value="full">整行</option>
                      <option value="half">半宽</option>
                    </select>
                    <button
                      type="button" aria-label="上移" disabled={index === 0}
                      className="p-2 disabled:opacity-25"
                      onClick={() => moveBlock(index, index - 1)}
                    >↑</button>
                    <button
                      type="button" aria-label="下移" disabled={index === blocks.length - 1}
                      className="p-2 disabled:opacity-25"
                      onClick={() => moveBlock(index, index + 1)}
                    >↓</button>
                    <button type="button" aria-label="移除" onClick={() => removeBlock(item.id)} className="p-2 text-red-600">
                      <X size={16} />
                    </button>
                  </div>
                  {item.type === 'text' ? (
                    <textarea
                      rows={3}
                      placeholder="输入一段文字"
                      value={item.text}
                      className="block w-full text-sm p-2 bg-[#F5F5F0] rounded"
                      onChange={e => {
                        const text = e.target.value;
                        setBlocks(prev => prev.map(block => block.id === item.id ? { ...item, text } : block));
                      }}
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      {item.type === 'image' && <img src={item.url} alt="" className="w-12 h-12 rounded object-cover" />}
                      <span className="flex-1 text-xs truncate">{item.url}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Related Links */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold text-gray-700 uppercase">
                  相关链接 Links（备注说明这个链接是什么）
                </label>
                <button
                  type="button"
                  onClick={addLink}
                  className="text-xs font-mono text-[#659900] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> 增加链接
                </button>
              </div>
              {links.map((link) => (
                <div key={link.id} className="p-2 rounded-lg border border-[#E5E5E0] bg-[#F9F9F6] space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={link.url}
                      onChange={(e) => updateLink(link.id, 'url', e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                    />
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => updateLink(link.id, 'label', e.target.value)}
                      placeholder="备注：这是什么链接"
                      className="flex-1 px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                    />
                    <button
                      type="button"
                      onClick={() => removeLink(link.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    {link.image ? (
                      <img src={link.image} alt="" className="w-14 h-10 rounded-md object-cover border border-[#E5E5E0] shrink-0 bg-white" />
                    ) : (
                      <span className="w-14 h-10 rounded-md border border-dashed border-[#E5E5E0] flex items-center justify-center text-[10px] font-mono text-gray-400 shrink-0">无图</span>
                    )}
                    <label className="cursor-pointer px-2.5 py-1.5 bg-white hover:bg-[#F5F5F0] border border-[#E5E5E0] rounded-md text-[10px] font-mono font-bold text-[#111111] inline-flex items-center gap-1 transition-colors">
                      <Upload className="w-3 h-3 text-[#8ACE00]" />
                      <span>{isUploadingMedia ? '上传中…' : link.image ? '更换背景图' : '上传背景图（视频截图）'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleLinkImageUpload(link.id, file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {link.image && (
                      <button
                        type="button"
                        onClick={() => updateLink(link.id, 'image', '')}
                        className="text-[10px] font-mono text-red-500 hover:underline"
                      >
                        移除
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {links.length === 0 && (
                <p className="text-[11px] text-gray-400 font-mono">暂无链接，点击上方「增加链接」添加。</p>
              )}
            </div>

            {/* Separate fields for Card Description and Homepage Pop-up Text */}
            <div className="p-4 bg-[#F9F9F6] rounded-xl border border-[#E5E5E0] space-y-4">
              <div className="text-xs font-mono font-bold text-[#111111] uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#8ACE00]" />
                <span>卡片展示文案</span>
              </div>

              {/* Card Summary / Description */}
              <div>
                <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1 flex items-center justify-between">
                  <span>{editType === 'project' ? 'Work 卡片一句话简述 Summary *' : 'Play 实验详细描述 Description *'}</span>
                  <span className="text-[10px] text-gray-500 font-normal">展示于列表卡片</span>
                </label>
                <textarea
                  rows={2}
                  value={editType === 'project' ? pSummary : eDescription}
                  onChange={(e) =>
                    editType === 'project'
                      ? setPSummary(e.target.value)
                      : setEDescription(e.target.value)
                  }
                  placeholder={editType === 'project' ? '概括该项目的核心亮点与价值...' : '描述该实验原型的功能逻辑...'}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                />
              </div>

              {/* Homepage Emoji Pop-up Configuration (Independent Line 1 & Line 2) */}
              <div className="pt-3 border-t border-[#E5E5E0] space-y-3">
                <div className="text-xs font-mono font-bold text-[#659900] uppercase tracking-wider flex items-center gap-1.5">
                  <span>✨ 首页 Emoji 吃掉后独立弹窗配置（两行均可自定义）</span>
                </div>

                {/* Pop-up Line 1: Title */}
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1 flex items-center justify-between">
                    <span>弹窗第一行：标题 (Pop-up Line 1)</span>
                    <span className="text-[10px] text-gray-400 font-normal">不填默认使用卡片标题</span>
                  </label>
                  <input
                    type="text"
                    value={editType === 'project' ? pHeroTitle : eHeroTitle}
                    onChange={(e) =>
                      editType === 'project'
                        ? setPHeroTitle(e.target.value)
                        : setEHeroTitle(e.target.value)
                    }
                    placeholder={
                      editType === 'project'
                        ? '例如：星巴克专星送项目（留空则显示项目主标题）'
                        : '例如：生成式 AI 语气净化器（留空则显示实验主标题）'
                    }
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00] font-mono text-xs font-bold"
                  />
                </div>

                {/* Pop-up Line 2: Highlight / Content */}
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 mb-1 flex items-center justify-between">
                    <span>弹窗第二行：文案 (Pop-up Line 2)</span>
                    <span className="text-[10px] text-gray-400 font-normal">不填默认使用卡片简述</span>
                  </label>
                  <input
                    type="text"
                    value={editType === 'project' ? pHeroHighlight : eHeroHighlight}
                    onChange={(e) =>
                      editType === 'project'
                        ? setPHeroHighlight(e.target.value)
                        : setEHeroHighlight(e.target.value)
                    }
                    placeholder={
                      editType === 'project'
                        ? '例如：林克檑主导的专星送外送特供策划'
                        : '例如：实时转换暴躁言论为职场优雅回复'
                    }
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00] font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            {editType === 'project' && (
              <>
                {/* Background */}
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    项目背景 Background
                  </label>
                  <textarea
                    rows={2}
                    value={pBackground}
                    onChange={(e) => setPBackground(e.target.value)}
                    placeholder="客户面临的痛点或挑战..."
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>

                {/* Solution */}
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    解决方案 Solution
                  </label>
                  <textarea
                    rows={3}
                    value={pSolution}
                    onChange={(e) => setPSolution(e.target.value)}
                    placeholder="策略拆解、设计创意与执行落地方案..."
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>

                {/* Impact List */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-mono font-bold text-gray-700 uppercase">
                      核心成果/数据亮点 Impact (每行一条)
                    </label>
                    <button
                      type="button"
                      onClick={() => setPImpact([...pImpact, ''])}
                      className="text-xs font-mono text-[#659900] hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> 增加一条
                    </button>
                  </div>
                  {pImpact.map((item, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const updated = [...pImpact];
                          updated[idx] = e.target.value;
                          setPImpact(updated);
                        }}
                        placeholder={`亮点 ${idx + 1}...`}
                        className="flex-grow px-3 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                      />
                      {pImpact.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPImpact(pImpact.filter((_, i) => i !== idx))}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Deliverables List */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-mono font-bold text-gray-700 uppercase">
                      具体产出物 Deliverables (每行一条)
                    </label>
                    <button
                      type="button"
                      onClick={() => setPDeliverables([...pDeliverables, ''])}
                      className="text-xs font-mono text-[#659900] hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> 增加一条
                    </button>
                  </div>
                  {pDeliverables.map((item, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const updated = [...pDeliverables];
                          updated[idx] = e.target.value;
                          setPDeliverables(updated);
                        }}
                        placeholder={`产出物 ${idx + 1}...`}
                        className="flex-grow px-3 py-1.5 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                      />
                      {pDeliverables.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPDeliverables(pDeliverables.filter((_, i) => i !== idx))
                          }
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Quote */}
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                    项目金句 / Quote
                  </label>
                  <input
                    type="text"
                    value={pQuote}
                    onChange={(e) => setPQuote(e.target.value)}
                    placeholder="如: “让每一杯咖啡，都成为一段时空小憩”"
                    className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
                  />
                </div>
              </>
            )}

            {/* Tags */}
            <div>
              <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                标签 Tags (用逗号隔开)
              </label>
              <input
                type="text"
                value={pTags}
                onChange={(e) => setPTags(e.target.value)}
                placeholder="商业项目, 品牌营销, 服务设计"
                className="w-full px-3 py-2 bg-[#F5F5F0] border border-[#E5E5E0] rounded-lg text-sm outline-hidden focus:border-[#8ACE00]"
              />
            </div>

            {/* Submit */}
            <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E0]">
              {initialItem ? (
                <button
                  type="button"
                  onClick={async () => {
                    playClickSound();
                    if (!confirmDelete) {
                      setConfirmDelete(true);
                      return;
                    }
                    const remove = editType === 'project' ? deleteProject : deleteExperiment;
                    if (await remove(initialItem.id)) (onDeleted ?? onClose)();
                    else setUploadError('删除失败，请稍后重试');
                  }}
                  className={`px-4 py-2.5 font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                    confirmDelete
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{confirmDelete ? '确认要彻底删除？' : '删除此项目/实验'}</span>
                </button>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    onClose();
                  }}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isUploadingMedia}
                  className="px-6 py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>保存并发布</span>
                </button>
              </div>
            </div>
          </form>
        )}
          </div>
        </div>
      </div>
    </div>
  );
};
