import React, { useState } from 'react';
import { NavTab } from '../types';
import { Volume2, VolumeX, Menu, X, Tag, Download } from 'lucide-react';
import { toggleAudioMute, getAudioMuteState, playClickSound } from '../utils/soundEffects';
import { downloadResumePdf } from '../utils/downloadResume';

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  creativeEnergy: number;
  activeTag: string | null;
  clearTagFilter: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeTag,
  clearTagFilter
}) => {
  const [muted, setMuted] = useState(getAudioMuteState());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabChange = (tab: NavTab) => {
    playClickSound();
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleMuteToggle = () => {
    const newState = toggleAudioMute();
    setMuted(newState);
    if (!newState) {
      playClickSound();
    }
  };

  const navItems: { id: NavTab; label: string }[] = [
    { id: 'work', label: 'Work' },
    { id: 'play', label: 'Play' },
    { id: 'mind', label: 'Mind' },
    { id: 'about', label: 'About' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#F8F8F5]/90 backdrop-blur-md border-b border-[#E5E5E0] transition-all duration-200">
      <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24 h-16 flex items-center justify-between">
        
        {/* Brand Logo / Top Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleTabChange('home')}
            className="group flex items-center gap-2 focus:outline-none"
            aria-label="Return to homepage"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-[#E5E5E0] hover:border-[#8ACE00] text-xs font-mono font-bold text-[#111111] rounded-full shadow-2xs transition-all">
              <span className="w-2 h-2 rounded-full bg-[#8ACE00] animate-ping" />
              <span className="whitespace-nowrap">
                {activeTab === 'home' ? 'Hello！我是林克檑~' : 'Hello！'}
              </span>
            </div>
          </button>

          {/* Active Tag Pill if any */}
          {activeTag && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-0.5 bg-[#111111] text-white text-[10px] font-mono uppercase tracking-wider font-bold">
              <Tag className="w-3 h-3 text-[#8ACE00]" />
              <span>#{activeTag}</span>
              <button
                onClick={clearTagFilter}
                className="ml-1 hover:text-[#8ACE00] font-bold"
                title="清除筛选"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Top Right Navigation */}
        <div className="flex items-center gap-4 sm:gap-6">
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 font-mono text-xs tracking-[0.15em] uppercase">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`relative py-1 transition-all duration-200 font-bold ${
                    isActive
                      ? 'text-[#659900] border-b-2 border-[#8ACE00]'
                      : 'text-[#111111] hover:text-[#659900]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 md:hidden">
            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#111111] border border-[#E5E5E0] bg-white focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E5E0] px-4 pt-2 pb-4 space-y-2 animate-fade-in shadow-xl">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`w-full text-left px-4 py-2.5 text-sm font-mono font-bold flex items-center justify-between uppercase border ${
                activeTab === item.id
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#111111] border-gray-200 hover:bg-gray-50'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              downloadResumePdf();
            }}
            className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 bg-[#8ACE00] text-[#111111] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#7BB800]"
          >
            <Download className="w-4 h-4" />
            <span>PDF简历下载</span>
          </button>
        </div>
      )}
    </header>
  );
};
