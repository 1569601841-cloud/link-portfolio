import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NavTab } from './types';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { CustomCursor } from './components/CustomCursor';
import { Header } from './components/Header';
import { HeroSnakeGame } from './components/HeroSnakeGame';
import { WorkSection, Featured } from './components/WorkSection';
import { PlaySection } from './components/PlaySection';
import { MindSection } from './components/MindSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { AdminLoginModal } from './components/AdminLoginModal';

type Page = { tab: NavTab; id: string | null; tag: string | null };

function readPage(): Page {
  const [path, query] = location.hash.slice(1).split('?');
  const [, section, id] = path.split('/');
  const tab = ['work', 'play', 'mind', 'about'].includes(section) ? (section as NavTab) : 'home';
  return {
    tab,
    id: id ? decodeURIComponentSafe(id) : null,
    tag: tab === 'work' ? new URLSearchParams(query).get('tag') : null,
  };
}

function decodeURIComponentSafe(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function PortfolioApp() {
  const [page, setPage] = useState(readPage);
  const { tab, id, tag } = page;
  const { projects, experiments } = usePortfolio();
  const [mindUnlocked, setMindUnlocked] = useState(false);
  const [homeEntranceCount, setHomeEntranceCount] = useState(0);
  const mindClicks = useRef<number[]>([]);
  const item = id && [...projects, ...experiments].find((entry) => entry.id === id);

  useEffect(() => {
    document.title = (item ? item.title + ' · ' : '') + '林克檑 · Lin Kelei';
  }, [item]);

  // Keep the grid mounted under the reader so returning restores filters and reading position.
  const syncPage = useCallback(() => {
    const next = readPage();
    const opening = next.id && !id;
    const closing = id && !next.id;
    const source = document.querySelector<HTMLElement>(
      '[data-cover-id="' + CSS.escape(id || next.id || '') + '"]'
    );
    const bounds = source?.getBoundingClientRect();
    function commit() {
      if (source) source.style.viewTransitionName = '';
      flushSync(() => setPage(next));
      if (tab !== next.tab || tag !== next.tag) window.scrollTo(0, 0);
    }
    if (
      !(opening || closing) ||
      !source ||
      !bounds ||
      bounds.bottom < 0 ||
      bounds.top > window.innerHeight ||
      !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      tab !== next.tab ||
      tag !== next.tag
    ) {
      commit();
      return;
    }
    if (opening) source.style.viewTransitionName = 'case-cover';
    const transition = document.startViewTransition(() => {
      commit();
      if (closing) source.style.viewTransitionName = 'case-cover';
    });
    transition.finished.finally(() => {
      source.style.viewTransitionName = '';
    });
  }, [tab, id, tag]);

  useEffect(() => {
    window.addEventListener('popstate', syncPage);
    return () => window.removeEventListener('popstate', syncPage);
  }, [syncPage]);

  function navigate(tab: NavTab, id: string | null = null, tag: string | null = null, replace = false) {
    const detail = id ? '/' + encodeURIComponent(id) : '';
    const query = tag ? '?tag=' + encodeURIComponent(tag) : '';
    const path = '#/' + tab + detail + query;
    if (location.hash !== path) {
      const state = { fromGrid: !!id };
      if (replace) history.replaceState(state, '', path);
      else history.pushState(state, '', path);
      syncPage();
    }
    if (!id && !page.id) window.scrollTo(0, 0);
  }

  function selectTab(target: NavTab) {
    if (target === 'mind') {
      const now = Date.now();
      mindClicks.current = [...mindClicks.current.filter((t) => now - t < 1000), now];
      if (mindClicks.current.length >= 3) setMindUnlocked(true);
    }
    if (target === 'home') {
      window.scrollTo(0, 0);
      navigate('home');
      if (tab === 'home') setHomeEntranceCount((c) => c + 1);
      return;
    }
    navigate(target);
  }

  const showTag = (value: string) => navigate('work', null, value);
  const openItem = (key: string) => navigate(tab, key, tag);
  const close = () => (history.state?.fromGrid ? history.back() : navigate(tab, null, tag, true));

  return (
    <>
      <div className="site-wrap">
        <Header activeTab={tab} setActiveTab={selectTab} />
        <main key={tab}>
          {tab === 'home' && (
            <div className="snake-home">
              <HeroSnakeGame
                onSelectProject={openItem}
                onScrollToAbout={() => selectTab('about')}
                entranceTrigger={homeEntranceCount}
              />
              <Featured onSelectProject={openItem} onAll={() => selectTab('work')} />
            </div>
          )}
          {tab === 'work' && (
            <WorkSection
              key={tag}
              onSelectProject={openItem}
              activeTag={tag}
              clearTag={() => selectTab('work')}
            />
          )}
          {tab === 'play' && <PlaySection onTagClick={showTag} onSelectExperiment={openItem} />}
          {tab === 'mind' &&
            (mindUnlocked ? (
              <MindSection onTagClick={showTag} mindUnlocked />
            ) : (
              <section className="sleeping-mind" id="mind">
                <h1>
                  Mind
                  <span className="eyes" aria-hidden="true" />
                </h1>
                <p>这个区域还在装修中，尚未开放…</p>
              </section>
            ))}
          {tab === 'about' && <AboutSection onTagClick={showTag} />}
        </main>
        <Footer />
      </div>
      <ProjectModal projectId={id} onClose={close} onTagClick={showTag} />
      <CustomCursor />
      <AdminLoginModal />
    </>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioApp />
    </PortfolioProvider>
  );
}
