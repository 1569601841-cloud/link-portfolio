import React, { useState } from 'react';
import { ArrowUpRight, Download, Plus } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CAPABILITY_GROUPS, SERVED_BRANDS, XIAOHONGSHU_URL } from '../data/aboutData';
import { downloadResumePdf } from '../utils/downloadResume';
import { AdminControlBar } from './AdminTopBanner';
import { AboutEditModal } from './AboutEditModal';
import './about.css';

interface AboutSectionProps {
  onTagClick: (tag: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = () => {
  const { aboutSummary, timelineData } = usePortfolio();
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});
  const { name, title, birthYear, location, photoUrl, bio, social } = aboutSummary;
  const displayName = name.split(' ', 1)[0];

  return (
    <section id="about" className="profile" aria-labelledby="profile-name">
      <AdminControlBar section="about" onOpenAboutEdit={() => setAboutModalOpen(true)} />

      <div className="profile-intro">
        <div>
          <h1 id="profile-name">
            {displayName}
            <span className="profile-period" aria-hidden="true" />
          </h1>
          <p className="profile-title">{title}</p>
          <p className="profile-facts">
            {birthYear && <span>{birthYear} 生</span>}
            {location && <span>现居{location}</span>}
          </p>
        </div>
        <div className="profile-bio">
          {photoUrl && failedPhoto !== photoUrl && (
            <img className="profile-portrait" src={photoUrl} alt={displayName} onError={() => setFailedPhoto(photoUrl)} />
          )}
          <p>{bio}</p>
          <div className="profile-links">
            <button type="button" onClick={downloadResumePdf}>
              下载 PDF 简历 <Download size={17} aria-hidden="true" />
            </button>
            {social?.xiaohongshu && (
              <a
                className="profile-social-link"
                href={XIAOHONGSHU_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                小红书 {social.xiaohongshu} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {timelineData.length > 0 && (
        <section className="profile-index">
          <h2>经历</h2>
          <div>
            {timelineData.map((item, index) => {
              const hasDetails = item.highlights.length > 0;
              const heading = (
                <>
                  <span className="profile-date">{item.period}</span>
                  <strong>{item.institution}</strong>
                  <span className="profile-role">{item.role.replace(/\s*&\s*/g, ' · ')}</span>
                </>
              );
              if (!hasDetails) {
                return <div key={index} className="profile-entry profile-heading">{heading}</div>;
              }
              return (
                <details key={index} className="profile-entry">
                  <summary className="profile-heading">
                    {heading}
                    <Plus size={21} aria-hidden="true" />
                  </summary>
                  <ul className="profile-highlights">
                    {item.institution.includes('北京师范大学') && <li>珠海校区 · 在读</li>}
                    {item.highlights.map((highlight, i) => <li key={i}>{highlight}</li>)}
                  </ul>
                </details>
              );
            })}
          </div>
        </section>
      )}

      <section className="profile-index">
        <h2>能力与工具</h2>
        <div>
          {CAPABILITY_GROUPS.map((group) => (
            <div key={group.category} className="profile-capability-row">
              <strong>{group.category}</strong>
              <p>{group.items.join(' · ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="profile-index">
        <h2>曾服务品牌</h2>
        <div className="profile-brands">
          {SERVED_BRANDS.map((brand) => {
            const showLogo = Boolean(brand.logo && !failedLogos[brand.id]);
            return (
              <div key={brand.id} className="profile-brand-card">
                <div className="profile-brand-mark">
                  {showLogo ? (
                    <img
                      src={import.meta.env.BASE_URL + brand.logo}
                      alt={brand.en}
                      onError={() => setFailedLogos((prev) => ({ ...prev, [brand.id]: true }))}
                    />
                  ) : (
                    <span className="brand-wordmark">{brand.en}</span>
                  )}
                </div>
                <span className="profile-brand-name">{brand.name}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="profile-index">
        <h2>正在研究</h2>
        <div className="profile-research-empty">毕业论文选题确定中，待更新。</div>
      </section>
      <AboutEditModal isOpen={aboutModalOpen} onClose={() => setAboutModalOpen(false)} />
    </section>
  );
};
