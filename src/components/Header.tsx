import { useEffect, useState } from 'react';
import { Menu, X, Download, Volume2, VolumeX } from 'lucide-react';
import { NavTab } from '../types';
import { toggleAudioMute, getAudioMuteState } from '../utils/soundEffects';
import { downloadResumePdf } from '../utils/downloadResume';

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'play', label: 'Play' },
  { id: 'mind', label: 'Mind' },
  { id: 'about', label: 'About' },
] as const;

export function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [muted, setMuted] = useState(getAudioMuteState);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  function navigate(tab: NavTab) {
    setOpen(false);
    setActiveTab(tab);
  }

  return (
    <header className="masthead">
      <button className="brand" aria-label="林克檑，返回首页" onClick={() => navigate('home')}>
        <span className="eyes" aria-hidden="true" />
        林克檑
      </button>
      <nav aria-label="主导航" id="primary-nav" className={open ? 'is-open' : ''}>
        {navItems.map(({ id, label }) => (
          <button key={id} onClick={() => navigate(id)} aria-current={activeTab === id ? 'page' : undefined}>
            {label}
          </button>
        ))}
        <button className="mobile-resume" onClick={downloadResumePdf}>
          PDF 简历下载 <Download size={16} />
        </button>
      </nav>
      <button
        className="sound-control"
        onClick={() => setMuted(toggleAudioMute())}
        aria-label={muted ? '开启音效' : '关闭音效'}
        title={muted ? '开启音效' : '关闭音效'}
      >
        {muted ? <VolumeX size={21} /> : <Volume2 size={21} />}
      </button>
      <button
        className="menu-control"
        aria-label={open ? '关闭菜单' : '打开菜单'}
        aria-expanded={open}
        aria-controls="primary-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <button
          tabIndex={-1}
          aria-label="收起菜单"
          className="menu-backdrop"
          onClick={() => setOpen(false)}
        />
      )}
    </header>
  );
}
