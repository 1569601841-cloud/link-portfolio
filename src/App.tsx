import React, { useState, useRef } from 'react';
import { NavTab } from './types';
import { PortfolioProvider } from './context/PortfolioContext';
import { CustomCursor } from './components/CustomCursor';
import { Header } from './components/Header';
import { HeroSnakeGame } from './components/HeroSnakeGame';
import { WorkSection } from './components/WorkSection';
import { PlaySection } from './components/PlaySection';
import { MindSection } from './components/MindSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { AdminTopBanner } from './components/AdminTopBanner';
import { AdminLoginModal } from './components/AdminLoginModal';

function PortfolioApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [creativeEnergy, setCreativeEnergy] = useState<number>(0);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [mindUnlocked, setMindUnlocked] = useState(false);
  const mindClickTimes = useRef<number[]>([]);

  const handleTagClick = (tag: string) => {
    setActiveTag(tag);
    setActiveTab('work');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToAbout = () => {
    setActiveTab('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetActiveTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'mind' && !mindUnlocked) {
      const now = Date.now();
      mindClickTimes.current = mindClickTimes.current.filter((t) => now - t < 1000);
      mindClickTimes.current.push(now);
      if (mindClickTimes.current.length >= 3) {
        setMindUnlocked(true);
        mindClickTimes.current = [];
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans antialiased selection:bg-[#8ACE00] selection:text-[#111111] flex flex-col justify-between">
      {/* Custom Desktop Snake Capsule Cursor */}
      <CustomCursor />

      {/* Global Navigation Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleSetActiveTab}
        creativeEnergy={creativeEnergy}
        activeTag={activeTag}
        clearTagFilter={() => setActiveTag(null)}
      />

      {/* Single-Page Active Tab Content View */}
      <main className="w-full flex-grow pt-16">
        {activeTab === 'home' && (
          <HeroSnakeGame
            onSelectProject={(id) => setSelectedProjectId(id)}
            creativeEnergy={creativeEnergy}
            setCreativeEnergy={setCreativeEnergy}
            onScrollToAbout={handleScrollToAbout}
            onGoPlay={() => {
              setActiveTab('play');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'work' && (
          <WorkSection
            onSelectProject={(id) => setSelectedProjectId(id)}
            activeTag={activeTag}
            onTagClick={handleTagClick}
          />
        )}

        {activeTab === 'play' && (
          <PlaySection
            onTagClick={handleTagClick}
            onSelectExperiment={(id) => setSelectedProjectId(id)}
          />
        )}

        {activeTab === 'mind' && (
          <MindSection onTagClick={handleTagClick} mindUnlocked={mindUnlocked} />
        )}

        {activeTab === 'about' && (
          <AboutSection
            onTagClick={handleTagClick}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      <ProjectModal
        projectId={selectedProjectId}
        onClose={() => setSelectedProjectId(null)}
        onTagClick={handleTagClick}
      />

      <AdminLoginModal />
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioApp />
    </PortfolioProvider>
  );
}
