import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { User, Award, Phone, Mail, MapPin, Download, ExternalLink, Code2 } from 'lucide-react';
import { downloadResumePdf } from '../utils/downloadResume';
import { AdminControlBar } from './AdminTopBanner';
import { AboutEditModal } from './AboutEditModal';

interface AboutSectionProps {
  onTagClick: (tag: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onTagClick }) => {
  const { aboutSummary, timelineData, skillGroups } = usePortfolio();
  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  const [primaryName, secondaryName] = aboutSummary.name.includes(' ')
    ? aboutSummary.name.split(' ', 2)
    : [aboutSummary.name, 'Link'];

  const handleDownloadClick = () => {
    downloadResumePdf();
  };

  return (
    <section id="about" className="w-full py-16 sm:py-24 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-10 sm:px-16 lg:px-24">
        {/* Section Header */}
        <div className="mb-12 pb-6 border-b border-[#E5E5E0]">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl sm:text-5xl font-black text-[#111111] tracking-tighter uppercase italic group/title cursor-default">
                ABOUT{' '}
                <span className="text-gray-400 font-serif not-italic text-lg sm:text-2xl inline-block overflow-hidden max-w-0 group-hover/title:max-w-xs transition-[max-width] duration-500 ease-out whitespace-nowrap align-bottom">
                  我的详情页
                </span>
              </h2>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#111111] text-white rounded-full font-mono text-xs font-bold uppercase tracking-widest mt-2">
                <User className="w-3.5 h-3.5 text-[#8ACE00]" />
                <span>04 / RESUME & CONTACT</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadClick}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E5E0] bg-white px-3 py-1.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#111111] transition-all duration-200 hover:bg-[#8ACE00] hover:text-[#111111] focus:outline-none focus:ring-0"
            >
              <Download className="w-4 h-4" />
              <span>PDF简历下载</span>
            </button>
          </div>
        </div>

        {/* Admin Management Toolbar */}
        <AdminControlBar section="about" onOpenAboutEdit={() => setAboutModalOpen(true)} />

        {/* 1. Summary Hero Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E5E5E0] shadow-xs mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#E5E5E0]">
            <div className="space-y-3 max-w-2xl">
              {/* Name - larger font */}
              <h3 className="text-[2.2rem] sm:text-[2.8rem] font-black text-[#111111] uppercase tracking-tighter leading-[0.95] flex items-baseline">
                <span>{primaryName}</span>
                {secondaryName && (
                  <>
                    <span className="w-[0.25em] inline-block" />
                    <span className="text-lg sm:text-xl font-mono font-semibold uppercase tracking-[0.3em] text-[#659900]">
                      {secondaryName}
                    </span>
                  </>
                )}
              </h3>

              {/* Title - larger font */}
              <p className="text-base sm:text-lg font-bold text-[#659900] font-mono uppercase tracking-wide">
                {aboutSummary.title}
              </p>

              {/* Born + Location tags moved below title */}
              <div className="flex items-center gap-3 flex-wrap pt-1">
                <span className="px-3 py-0.5 bg-[#8ACE00] text-[#111111] text-xs font-mono font-bold rounded-full">
                  BORN 2001.07.17
                </span>
                <span className="px-3 py-0.5 bg-[#111111] text-white text-xs font-mono font-bold rounded-full flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#8ACE00]" />
                  <span>现居地：{aboutSummary.location || '广东·珠海'}</span>
                </span>
              </div>
            </div>

            {/* Right side: Photo placeholder */}
            <div className="flex flex-col items-center self-start md:self-auto md:self-end md:w-52 lg:w-64">
              {/* Square passport photo placeholder */}
              <div className="w-24 h-32 sm:w-28 sm:h-36 bg-[#F5F5F0] border-2 border-dashed border-[#D1D1C8] rounded-3xl flex items-center justify-center overflow-hidden shrink-0">
                {aboutSummary.photoUrl ? (
                  <img
                    src={aboutSummary.photoUrl}
                    alt="证件照"
                    className="w-full h-full object-cover rounded-3xl"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-gray-400">
                    <User className="w-8 h-8" />
                    <span className="text-[10px] font-mono font-bold uppercase">证件照</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-xs font-mono font-bold text-gray-500 uppercase tracking-widest mb-2">
              EXECUTIVE SUMMARY / 个人总结
            </h4>
            <p className="text-sm text-[#111111] leading-relaxed font-sans font-medium max-w-4xl whitespace-pre-line">
              {aboutSummary.bio}
            </p>
          </div>
        </div>

        {/* 2. Timeline Grid */}
        <div className="mb-14">
          <h3 className="text-xl sm:text-2xl font-black text-[#111111] mb-6 flex items-center gap-2 uppercase tracking-tight italic">
            <Award className="w-5 h-5 text-[#8ACE00]" />
            <span>Timeline / 经历时间轴</span>
          </h3>

          <div className="relative border-l-2 border-[#E5E5E0] ml-4 space-y-8 pl-6 sm:pl-8">
            {timelineData.map((item, idx) => {
              const isCurrentStage = item.institution.includes('北京师范大学');
              const dotColor = isCurrentStage ? 'bg-[#F59E0B] ring-4 ring-[#F59E0B]/20' : 'bg-[#8ACE00]';

              return (
                <div key={idx} className="relative group cursor-pointer">
                  {/* Timeline Dot Centered to Card Line */}
                  <div
                    className={`absolute -left-[33px] sm:-left-[41px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white transition-transform duration-300 group-hover:scale-150 z-10 ${dotColor}`}
                  />

                  {/* Rectangle Card with Group Scale Animation */}
                  <div className="bg-white p-5 rounded-xl border border-[#E5E5E0] transition-all duration-300 group-hover:scale-[1.02] group-hover:border-[#8ACE00] group-hover:shadow-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-white font-bold bg-[#111111] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          {item.period}
                        </span>
                        {isCurrentStage && (
                          <span className="text-[10px] font-mono font-black text-[#111111] bg-[#F59E0B] px-2 py-0.5 rounded-full animate-pulse">
                            珠海校区·在读
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono font-bold text-gray-500 uppercase">
                        {item.type === 'career' ? '💼 COMMERCIAL' : '🎓 ACADEMIC'}
                      </span>
                    </div>

                    <h4 className="text-base font-black text-[#111111] uppercase">
                      {item.institution} <span className="text-gray-600 font-normal text-sm">| {item.role}</span>
                    </h4>

                    <ul className="mt-3 space-y-1.5 text-xs text-gray-700 font-medium font-sans">
                      {item.highlights.map((hl, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2">
                          <span className={isCurrentStage ? 'text-[#F59E0B] font-bold' : 'text-[#8ACE00] font-bold'}>•</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Skill Matrix */}
        <div className="mb-14">
          <h3 className="text-xl sm:text-2xl font-black text-[#111111] mb-6 flex items-center gap-2 uppercase tracking-tight italic">
            <Code2 className="w-5 h-5 text-[#8ACE00]" />
            <span>Skill Matrix / 核心技能矩阵</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skillGroups.map((group, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl border border-[#E5E5E0] shadow-xs">
                <h4 className="text-base font-black text-[#111111] mb-4 pb-2 border-b border-[#E5E5E0] flex items-center justify-between font-mono uppercase">
                  <span>{group.category}</span>
                </h4>

                <div className="space-y-4">
                  {group.skills.map((skill, sIdx) => (
                    <div key={sIdx}>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1 font-mono">
                        <span className="text-[#111111] font-bold">{skill.name}</span>
                        <span className="text-[#659900] font-mono">{skill.level}%</span>
                      </div>

                      <div className="w-full h-2 bg-[#F5F5F0] rounded-full overflow-hidden border border-[#E5E5E0]">
                        <div
                          className="h-full bg-[#8ACE00] rounded-full transition-all duration-700"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>

                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {skill.tags.map((st) => (
                          <span
                            key={st}
                            className="text-[10px] font-mono px-2 py-0.5 bg-[#F5F5F0] border border-[#E5E5E0] text-[#111111] font-bold rounded-full"
                          >
                            #{st}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Contact Cards */}
        <div className="bg-[#111111] text-white p-6 sm:p-8 rounded-2xl border border-[#111111] shadow-lg">
          <h3 className="text-xl font-black mb-1 uppercase tracking-tight italic font-mono text-white">
            Contact & Socials / 联系与社交
          </h3>
          <p className="text-xs font-mono text-gray-400 mb-6">
            随时欢迎关于商业策划、服务设计与 AIGC 原型合作的交流！
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href={`tel:${aboutSummary.phone}`}
              className="p-4 bg-[#1A1A1A] hover:bg-[#222222] border border-[#333333] hover:border-[#8ACE00] rounded-xl transition-colors flex items-center gap-3"
            >
              <Phone className="w-5 h-5 text-[#8ACE00]" />
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">电话 PHONE</span>
                <span className="text-sm font-mono font-bold">{aboutSummary.phone}</span>
              </div>
            </a>

            <a
              href={`mailto:${aboutSummary.email}`}
              className="p-4 bg-[#1A1A1A] hover:bg-[#222222] border border-[#333333] hover:border-[#8ACE00] rounded-xl transition-colors flex items-center gap-3"
            >
              <Mail className="w-5 h-5 text-[#8ACE00]" />
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">邮箱 EMAIL</span>
                <span className="text-sm font-mono font-bold">{aboutSummary.email}</span>
              </div>
            </a>

            <div className="p-4 bg-[#1A1A1A] border border-[#333333] rounded-xl flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#8ACE00]" />
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">现居地 LOCATION</span>
                <span className="text-xs font-mono font-bold">广东·珠海</span>
              </div>
            </div>

            <div className="p-4 bg-[#1A1A1A] border border-[#333333] rounded-xl flex items-center gap-3">
              <ExternalLink className="w-5 h-5 text-[#8ACE00]" />
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">社交媒体 SOCIAL</span>
                <span className="text-xs font-mono font-semibold">{aboutSummary.social?.xiaohongshu || 'Link'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal for editing About data */}
        <AboutEditModal isOpen={aboutModalOpen} onClose={() => setAboutModalOpen(false)} />
      </div>
    </section>
  );
};
