import React from 'react';
import { ArrowUp, Download, Wrench } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { downloadResumePdf } from '../utils/downloadResume';
import { playClickSound } from '../utils/soundEffects';
import './about.css';

export const Footer: React.FC = () => {
  const { aboutSummary, isAdminMode, exportAllSeed, setOpenAdminLogin } = usePortfolio();
  const { slogan, phone, email, location } = aboutSummary;

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  const downloadBackup = () => {
    playClickSound();
    const data = new Blob([exportAllSeed()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(data);
    link.download = 'seed-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  return (
    <footer className="colophon">
      <div className="colophon-content">
        <div className="colophon-brand">
          <p className="colophon-signature"><span>LIN K</span>ELEI</p>
          <p>{slogan}</p>
        </div>

        <address>
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {phone && <a href={`tel:${phone}`}>{phone.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1-$2-$3')}</a>}
        </address>

        <div className="colophon-actions">
          <button type="button" onClick={downloadResumePdf}>下载 PDF 简历 <Download size={17} aria-hidden="true" /></button>
          <button type="button" onClick={scrollToTop}>返回顶部 <ArrowUp size={18} aria-hidden="true" /></button>
        </div>
      </div>

      <div className="colophon-bottom">
        <button
          className="colophon-admin"
          type="button"
          onClick={() => {
            playClickSound();
            setOpenAdminLogin(true);
          }}
          title="管理入口"
          aria-label="管理入口"
        >
          <Wrench size={14} aria-hidden="true" />
        </button>
        <span>© {new Date().getFullYear()} LIN KELEI</span>
        {isAdminMode && (
          <button type="button" onClick={downloadBackup}>
            <Download size={15} aria-hidden="true" /> 导出完整备份
          </button>
        )}
        {location && <span className="colophon-location">{location}</span>}
      </div>
    </footer>
  );
};
