import React from 'react';
import { Download, ArrowUp, Mail, Phone, MapPin, Wrench } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { downloadResumePdf } from '../utils/downloadResume';
import { playClickSound } from '../utils/soundEffects';

export const Footer: React.FC = () => {
  const { isAdminMode, exportAllSeed, setOpenAdminLogin } = usePortfolio();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#111111] text-white py-16 border-t border-[#222222] font-sans">
      <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24">
        
        {/* Top Info Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-[#222222] items-start">
          
          {/* Brand & Slogan */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-black italic tracking-tight text-xl uppercase font-sans">
                <span className="text-[#8ACE00]">LIN K</span>
                <span className="text-white">ELEI</span>
              </span>
            </div>
            <p className="text-sm font-mono font-bold text-gray-400">
              Linking Ideas, Feeding Curiosity.
            </p>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-4 space-y-2 text-xs font-mono text-gray-300">
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1.5">
              CONTACT & LOCATION
            </div>
            <div className="flex items-center gap-2 hover:text-[#8ACE00] transition-colors">
              <Mail className="w-3.5 h-3.5 text-[#8ACE00]" />
              <a href="mailto:1569601841@qq.com">1569601841@qq.com</a>
            </div>
            <div className="flex items-center gap-2 hover:text-[#8ACE00] transition-colors">
              <Phone className="w-3.5 h-3.5 text-[#8ACE00]" />
              <a href="tel:13587986081">135-8798-6081</a>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <MapPin className="w-3.5 h-3.5 text-[#8ACE00]" />
              <span>现居地：广东·珠海</span>
            </div>
          </div>

          {/* Actions: Download PDF & Back To Top */}
          <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3">
            <button
              onClick={() => downloadResumePdf()}
              className="px-4 py-2.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-mono font-bold text-xs flex items-center gap-2 transition-colors uppercase rounded-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF简历下载</span>
            </button>

            <button
              onClick={scrollToTop}
              className="px-3 py-2 bg-[#222222] hover:bg-[#333333] text-gray-300 hover:text-white font-mono text-xs flex items-center gap-1.5 transition-colors rounded-xs border border-[#333333]"
            >
              <span>返回顶部</span>
              <ArrowUp className="w-3.5 h-3.5 text-[#8ACE00]" />
            </button>
          </div>
        </div>

        {/* Bottom Copyright Row with discrete wrench icon on bottom left */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-mono">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playClickSound();
                setOpenAdminLogin(true);
              }}
              className="p-1 text-gray-600 hover:text-[#8ACE00] transition-colors rounded-xs cursor-pointer opacity-70 hover:opacity-100"
              title="管理入口"
              aria-label="管理入口"
            >
              <Wrench className="w-3.5 h-3.5" />
            </button>
            <span>© 2026 LIN KELEI V1.0</span>
          </div>
          {isAdminMode && (
            <button
              onClick={() => {
                playClickSound();
                const seed = exportAllSeed();
                const b = new Blob([seed], { type: 'application/json' });
                const u = URL.createObjectURL(b);
                const a = document.createElement('a');
                a.href = u; a.download = 'seed-backup.json'; a.click();
              }}
              className="px-3 py-1.5 bg-[#222] hover:bg-[#333] text-gray-400 hover:text-[#8ACE00] rounded-full text-[10px] flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3 h-3" />
              <span>导出完整备份</span>
            </button>
          )}
        </div>

      </div>
    </footer>
  );
};
