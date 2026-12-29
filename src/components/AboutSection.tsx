import React, { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { downloadResumePdf } from '../utils/downloadResume';
import { AdminControlBar } from './AdminTopBanner';
import { AboutEditModal } from './AboutEditModal';
import './about.css';

interface AboutSectionProps {
  onTagClick: (tag: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = () => {
  const { aboutSummary, timelineData, skillGroups } = usePortfolio();
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState<string>();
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
            {social?.xiaohongshu && <span>小红书 {social.xiaohongshu}</span>}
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
                  <span className="profile-role">{item.role}</span>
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

      {skillGroups.length > 0 && (
        <section className="profile-index">
          <h2>技能</h2>
          <div>
            {skillGroups.map((group, index) => (
              <details key={index} className="profile-entry">
                <summary className="profile-heading profile-skill-heading">
                  <strong>{group.category}</strong>
                  <Plus size={21} aria-hidden="true" />
                </summary>
                <ul className="profile-skills">
                  {group.skills.map((skill, i) => (
                    <li key={i}>
                      <span>{skill.name}</span>
                      <small>{skill.tags.join(' / ')}</small>
                      <span className="profile-level">{skill.level}%</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      )}
      <AboutEditModal isOpen={aboutModalOpen} onClose={() => setAboutModalOpen(false)} />
    </section>
  );
};
