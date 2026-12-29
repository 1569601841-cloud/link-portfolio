import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { X, Copy, Check, Download, Upload, RefreshCw } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface JsonExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JsonExportModal: React.FC<JsonExportModalProps> = ({ isOpen, onClose }) => {
  const { exportAllJson, exportAllSeed, importJsonData, resetAllData } = usePortfolio();
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [copiedP, setCopiedP] = useState(false);
  const [copiedE, setCopiedE] = useState(false);

  const [importProjectsText, setImportProjectsText] = useState('');
  const [importExperimentsText, setImportExperimentsText] = useState('');
  const [importSuccess, setImportSuccess] = useState<boolean | null>(null);

  if (!isOpen) return null;

  const { projects, experiments } = exportAllJson();

  const handleCopyProjects = () => {
    playClickSound();
    navigator.clipboard.writeText(projects);
    setCopiedP(true);
    setTimeout(() => setCopiedP(false), 2000);
  };

  const handleCopyExperiments = () => {
    playClickSound();
    navigator.clipboard.writeText(experiments);
    setCopiedE(true);
    setTimeout(() => setCopiedE(false), 2000);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    const ok = await importJsonData(importProjectsText, importExperimentsText);
    setImportSuccess(ok);
    if (ok) {
      setTimeout(() => {
        setImportSuccess(null);
        onClose();
      }, 1000);
    }
  };

  const handleReset = () => {
    if (window.confirm('确定要清空修改，恢复为项目初始内置的数据吗？')) {
      playClickSound();
      resetAllData();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white max-w-3xl w-full p-6 sm:p-8 rounded-2xl border border-[#E5E5E0] shadow-2xl relative max-h-[90vh] overflow-y-auto animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E5E0]">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#659900]">
              DATA MANAGEMENT / 数据导出与批量导入
            </span>
            <h3 className="text-xl font-bold text-[#111111]">数据备份与 JSON 管理</h3>
          </div>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-2 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[#E5E5E0] pb-3">
          <button
            onClick={() => {
              playClickSound();
              setActiveTab('export');
            }}
            className={`px-4 py-2 font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'export'
                ? 'bg-[#111111] text-white'
                : 'bg-[#F5F5F0] text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Download className="w-4 h-4 text-[#8ACE00]" />
            <span>导出当前全部数据 (JSON)</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveTab('import');
            }}
            className={`px-4 py-2 font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'import'
                ? 'bg-[#111111] text-white'
                : 'bg-[#F5F5F0] text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Upload className="w-4 h-4 text-[#8ACE00]" />
            <span>批量导入 JSON 数据</span>
          </button>
        </div>

        {activeTab === 'export' ? (
          <div className="space-y-6">
            <p className="text-xs text-gray-600 leading-relaxed font-sans">
              你在界面上添加或修改的内容已自动保存在本地。你也可以将以下 JSON 代码一键复制，保存到你的代码文件 <code className="bg-gray-100 px-1 py-0.5 rounded text-[#659900]">src/data/projectsData.ts</code> 中进行永久更新。
            </p>

            {/* Projects JSON */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-[#111111] uppercase">
                  1. 项目数据 PROJECTS_DATA (Work)
                </span>
                <button
                  onClick={handleCopyProjects}
                  className="px-3 py-1 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-md transition-colors flex items-center gap-1.5"
                >
                  {copiedP ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedP ? '已复制到剪贴板！' : '一键复制 Projects JSON'}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={projects}
                rows={8}
                className="w-full p-3 bg-[#1A1A1A] text-[#8ACE00] font-mono text-xs rounded-xl border border-gray-800 outline-hidden leading-relaxed"
              />
            </div>

            {/* Experiments JSON */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-[#111111] uppercase">
                  2. 实验数据 EXPERIMENTS_DATA (Play)
                </span>
                <button
                  onClick={handleCopyExperiments}
                  className="px-3 py-1 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-md transition-colors flex items-center gap-1.5"
                >
                  {copiedE ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedE ? '已复制到剪贴板！' : '一键复制 Experiments JSON'}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={experiments}
                rows={6}
                className="w-full p-3 bg-[#1A1A1A] text-[#8ACE00] font-mono text-xs rounded-xl border border-gray-800 outline-hidden leading-relaxed"
              />
            </div>

            {/* Reset option */}
            <div className="pt-4 border-t border-[#E5E5E0] flex justify-between items-center flex-wrap gap-2">
              <button
                onClick={() => {
                  playClickSound();
                  const seed = exportAllSeed();
                  const b = new Blob([seed], { type: 'application/json' });
                  const u = URL.createObjectURL(b);
                  const a = document.createElement('a');
                  a.href = u; a.download = 'seed-backup.json'; a.click();
                }}
                className="px-4 py-2 bg-[#8ACE00]/10 hover:bg-[#8ACE00]/20 text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出完整种子备份</span>
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-mono text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>重置为初始系统默认数据</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleImportSubmit} className="space-y-4">
            <p className="text-xs text-gray-600 font-sans">
              将包含项目数组的 JSON 代码粘贴到下方，即可一键批量替换页面项目数据。
            </p>

            <div>
              <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                项目 JSON (Projects Array)
              </label>
              <textarea
                value={importProjectsText}
                onChange={(e) => setImportProjectsText(e.target.value)}
                placeholder="[ { id: '...', title: '...' } ]"
                rows={6}
                className="w-full p-3 bg-[#F5F5F0] border border-[#E5E5E0] rounded-xl font-mono text-xs outline-hidden focus:border-[#8ACE00]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1">
                实验/原型 JSON (Experiments Array, 可选)
              </label>
              <textarea
                value={importExperimentsText}
                onChange={(e) => setImportExperimentsText(e.target.value)}
                placeholder="[ { id: '...', title: '...' } ]"
                rows={4}
                className="w-full p-3 bg-[#F5F5F0] border border-[#E5E5E0] rounded-xl font-mono text-xs outline-hidden focus:border-[#8ACE00]"
              />
            </div>

            {importSuccess === false && (
              <p className="text-xs text-red-500 font-mono">
                导入失败，请检查 JSON 格式是否正确 (需为合法数组)。
              </p>
            )}

            {importSuccess === true && (
              <p className="text-xs text-[#659900] font-mono font-bold">
                导入成功！页面已自动刷新显示。
              </p>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono text-xs font-bold rounded-lg transition-colors shadow-xs"
              >
                确认解析并批量导入
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
