import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProjectItem, ExperimentItem, AboutSummary, TimelineItem, SkillGroup, BrainNode, BookItem, MiniEssay, MindQuestion, MindComment, EasterEggItem, IdeaItem } from '../types';
import { HUYI_XIAOZAO_PROJECT, INSTINCT_WIKI_PATCH, OCEAN_VISITOR_PATCH, PROJECTS_DATA, SBUX_MERCH_PATCH, SBUX_PASSWORDS_PATCH, SBUX_SPACETIME_PATCH, WHITE_RABBIT_PATCH, YAOO_RECYCLE_PATCH, ZHUZHU_IP_PATCH } from '../data/projectsData';
import { BRAIN_BUS_DOWNLOAD_URL, EXPERIMENTS_DATA as INITIAL_EXPERIMENTS, MIDNIGHT_ISLAND_LINK_AND_COVER, SHATTER_RECONSTRUCT_PATCH, TOY_INTRO_PATCHES, VOICE_PURIFIER_ASSETS } from '../data/experimentsData';
import { ABOUT_SUMMARY as INITIAL_ABOUT_SUMMARY, TIMELINE_DATA as INITIAL_TIMELINE, SKILL_GROUPS as INITIAL_SKILLS } from '../data/aboutData';
import { READING_LIST as INITIAL_READING, MINI_ESSAYS as INITIAL_ESSAYS, FUTURE_TAGS as INITIAL_FUTURE_TAGS } from '../data/mindData';
import { INITIAL_EASTER_EGGS } from '../data/easterEggData';
import { db, auth } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';

// The original seed and existing documents both use the old coffee terminology.
function coffeeCopy(project: ProjectItem): ProjectItem {
  if (project.id === 'zhuzhu-ip') {
    return {
      ...project,
      ...ZHUZHU_IP_PATCH,
    };
  }
  if (project.id === 'sbux-merch') {
    return {
      ...project,
      ...SBUX_MERCH_PATCH,
    };
  }
  if (project.id === 'ocean-visitor') {
    return {
      ...project,
      ...OCEAN_VISITOR_PATCH,
    };
  }
  if (project.id === 'white-rabbit') {
    return {
      ...project,
      ...WHITE_RABBIT_PATCH,
    };
  }
  if (project.id === 'instinct-wiki') {
    return {
      ...project,
      ...INSTINCT_WIKI_PATCH,
    };
  }
  if (project.id === 'yaoo-recycle') {
    return {
      ...project,
      ...YAOO_RECYCLE_PATCH,
    };
  }
  if (project.id === 'sbux-spacetime') {
    return {
      ...project,
      ...SBUX_SPACETIME_PATCH,
    };
  }
  if (project.id === 'sbux-passwords') {
    return {
      ...project,
      ...SBUX_PASSWORDS_PATCH,
    };
  }
  return project;
}

function parseTimeframeRange(timeframe?: string): { start: number; end: number } {
  if (!timeframe) return { start: 0, end: 0 };
  const matches = [...timeframe.matchAll(/(\d{4})(?:[./-](\d{1,2}))?/g)];
  if (!matches.length) return { start: 0, end: 0 };
  const toScore = (m: RegExpMatchArray) => Number(m[1]) * 100 + (m[2] ? Number(m[2]) : 0);
  const start = toScore(matches[0]);
  const isOngoing = /至今|present/i.test(timeframe);
  const end = isOngoing ? 999999 : toScore(matches[matches.length - 1]);
  return { start, end };
}

function sortByTimeframeDesc<T extends { timeframe?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const ra = parseTimeframeRange(a.timeframe);
    const rb = parseTimeframeRange(b.timeframe);
    if (rb.end !== ra.end) return rb.end - ra.end;
    return rb.start - ra.start;
  });
}

const INITIAL_PROJECTS = sortByTimeframeDesc(PROJECTS_DATA.map(coffeeCopy));
const INITIAL_EXPERIMENTS_SORTED = sortByTimeframeDesc(INITIAL_EXPERIMENTS);

const DEFAULT_BRAIN_NODES: BrainNode[] = [
  {
    "color": "#8ACE00",
    "desc": "以同理心拆解全局触点，用蓝图连接商业价值与用户满意度。",
    "name": "服务设计"
  },
  {
    "desc": "用自然语言敲代码，把 50 页 PPT 转化为半天建成的原型。",
    "name": "AIGC Vibe Coding",
    "color": "#06B6D4"
  },
  {
    "desc": "拒绝冰冷满减，用会心的社畜暗号撬动社群自发传播。",
    "color": "#F59E0B",
    "name": "爆款暗号营销"
  },
  {
    "desc": "将复杂的新污染物拟人化，用桌游让教育润物细无声。",
    "color": "#8B5CF6",
    "name": "亲子科普转译"
  },
  {
    "color": "#EF4444",
    "name": "2001 属蛇哲学",
    "desc": "吃掉多学科杂乱灵感，消化吐出真正能落地的创意价值。"
  }
];

const DEFAULT_QUESTIONS: MindQuestion[] = [
  {
    "category": "AIGC 与未来设计",
    "id": "q-1",
    "question": "AI 会让未来的人类更有创意，还是会让人类的思维退化？",
    "comments": [
      {
        "content": "我认为 AI 会极大地降低试错成本，让不擅长画图的人也能表达思想，创意总量会爆发，但精品鉴赏力变难了！",
        "author": "极客设计迷",
        "createdAt": "2026.08.02 10:15",
        "id": "c-1"
      },
      {
        "content": "这就是我做 Vibe Coding 的灵感来源——把技术门槛抹平后，剩下的就是对商业痛点和人性洞察的极度考验。",
        "author": "Link",
        "id": "c-2",
        "createdAt": "2026.08.02 11:00"
      }
    ],
    "createdAt": "2026.08.01",
    "description": "当生成式 AI 能在几秒钟内完成 50 个创意方案，设计师的核心竞争力是提问与鉴赏力，还是深度的动手构建能力？"
  },
  {
    "description": "一般来说体验设计往往会被认为是用户体验，是关于交互的体验，但……",
    "category": "服务设计哲学",
    "createdAt": "2026.08.03",
    "id": "q-2",
    "question": "服务设计还是体验设计",
    "comments": [
      {
        "author": "社群运营官",
        "id": "c-3",
        "createdAt": "2026.08.04 15:20",
        "content": "标准线决定底线，洞察力决定上限！满分服务都是在标准流程之外给用户的额外惊喜。"
      }
    ]
  }
];

interface PortfolioContextType {
  projects: ProjectItem[];
  experiments: ExperimentItem[];
  aboutSummary: AboutSummary;
  timelineData: TimelineItem[];
  skillGroups: SkillGroup[];
  brainNodes: BrainNode[];
  readingList: BookItem[];
  miniEssays: MiniEssay[];
  futureTags: string[];
  questions: MindQuestion[];
  easterEggs: EasterEggItem[];
  ideas: IdeaItem[];
  saveIdea: (idea: IdeaItem) => Promise<boolean>;
  deleteIdea: (id: string) => Promise<boolean>;
  isAdminMode: boolean;
  setIsAdminMode: (val: boolean) => void;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  openAdminLogin: boolean;
  setOpenAdminLogin: (val: boolean) => void;
  saveProject: (project: ProjectItem) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  saveExperiment: (experiment: ExperimentItem) => Promise<boolean>;
  deleteExperiment: (id: string) => Promise<boolean>;
  saveAboutSummary: (summary: AboutSummary) => Promise<void>;
  saveTimelineData: (timeline: TimelineItem[]) => Promise<void>;
  saveSkillGroups: (skills: SkillGroup[]) => Promise<void>;
  saveBrainNodes: (nodes: BrainNode[]) => Promise<void>;
  saveReadingList: (list: BookItem[]) => Promise<void>;
  saveMiniEssays: (essays: MiniEssay[]) => Promise<void>;
  saveFutureTags: (tags: string[]) => Promise<void>;
  saveQuestion: (q: MindQuestion) => Promise<void>;
  deleteQuestion: (id: string) => Promise<void>;
  addCommentToQuestion: (questionId: string, author: string, content: string) => Promise<void>;
  saveEasterEgg: (egg: EasterEggItem) => Promise<void>;
  deleteEasterEgg: (id: string) => Promise<void>;
  resetEasterEggs: () => Promise<void>;
  resetAllData: () => Promise<void>;
  importJsonData: (projectsJson: string, experimentsJson?: string) => Promise<boolean>;
  exportAllJson: () => { projects: string; experiments: string };
  exportAllSeed: () => string;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

const INITIAL_IDEAS: IdeaItem[] = [
  {
    "createdAt": "2026.08.01",
    "id": "idea-1",
    "isFromAdmin": true,
    "content": "在键盘里钓鱼",
    "likes": 0,
    "author": "Link"
  },
  {
    "id": "idea-1786107315142",
    "content": "哈哈哈哈哈哈哈",
    "createdAt": "2026.08.07",
    "likes": 1,
    "isFromAdmin": false,
    "author": "匿名灵感"
  },
  {
    "isFromAdmin": false,
    "id": "idea-1786801475482",
    "content": "记录自己所有的尴尬时刻",
    "likes": 0,
    "author": "匿名灵感",
    "createdAt": "2026.08.15"
  },
  {
    "likes": 0,
    "id": "idea-2",
    "content": "人生老虎机",
    "author": "Link",
    "isFromAdmin": true,
    "createdAt": "2026.08.02"
  }
];

const ADMIN_UID = 'EotzASTeeKa5ObQKKuWdkoIZbnu2';
export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [experiments, setExperiments] = useState<ExperimentItem[]>(INITIAL_EXPERIMENTS_SORTED);

  const [aboutSummary, setAboutSummary] = useState<AboutSummary>(INITIAL_ABOUT_SUMMARY);
  const [timelineData, setTimelineData] = useState<TimelineItem[]>(INITIAL_TIMELINE);
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(INITIAL_SKILLS);

  const [brainNodes, setBrainNodes] = useState<BrainNode[]>(DEFAULT_BRAIN_NODES);
  const [readingList, setReadingList] = useState<BookItem[]>(INITIAL_READING);
  const [miniEssays, setMiniEssays] = useState<MiniEssay[]>(INITIAL_ESSAYS);
  const [futureTags, setFutureTags] = useState<string[]>(INITIAL_FUTURE_TAGS);
  const [questions, setQuestions] = useState<MindQuestion[]>(DEFAULT_QUESTIONS);
  const [easterEggs, setEasterEggs] = useState<EasterEggItem[]>(INITIAL_EASTER_EGGS);
  const [ideas, setIdeas] = useState<IdeaItem[]>(INITIAL_IDEAS);

  const [adminUid, setAdminUid] = useState<string | null>(null);

  const [openAdminLogin, setOpenAdminLogin] = useState<boolean>(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => setAdminUid(user?.uid ?? null));
    return () => unsub();
  }, []);

  // 只有指定管理员账号登录后，才开启管理模式
  const isAdminMode = adminUid === ADMIN_UID;

  const loginAdmin = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user.uid !== ADMIN_UID) {
      await signOut(auth);
      throw new Error('该账号没有管理权限');
    }
  };

  const logoutAdmin = async () => {
    await signOut(auth);
  };

  const setIsAdminMode = (val: boolean) => {
    if (!val) logoutAdmin();
  };

  // Real-time listener for projects
  useEffect(() => {
    const projectsRef = collection(db, 'projects');
    const unsubscribe = onSnapshot(
      projectsRef,
      async (snapshot) => {
        if (snapshot.empty) {
          setProjects(INITIAL_PROJECTS);
        } else {
          const items: ProjectItem[] = snapshot.docs.map((d) => coffeeCopy(d.data() as ProjectItem));
          if (!items.some((p) => p.id === HUYI_XIAOZAO_PROJECT.id)) {
            items.push(HUYI_XIAOZAO_PROJECT);
          }
          setProjects(sortByTimeframeDesc(items));
        }
      },
      (error) => {
        console.error('Firestore projects listener error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for experiments
  useEffect(() => {
    const experimentsRef = collection(db, 'experiments');
    const unsubscribe = onSnapshot(
      experimentsRef,
      async (snapshot) => {
        if (snapshot.empty) {
          setExperiments(INITIAL_EXPERIMENTS_SORTED);
        } else {
          const items = snapshot.docs.map((d) => {
            const experiment = d.data() as ExperimentItem;
            const legacy = 'https://1569601841-cloud.github.io/link-portfolio/play-covers/';
            if (experiment.coverImage?.startsWith(legacy)) {
              experiment.coverImage = import.meta.env.BASE_URL + 'play-covers/' + experiment.coverImage.slice(legacy.length);
            }
            if (experiment.id === 'brain-bus' && experiment.externalUrl === 'https://1569601841-cloud.github.io/brain-bus/') {
              return { ...experiment, externalUrl: BRAIN_BUS_DOWNLOAD_URL };
            }
            if (experiment.id === 'midnight-island') {
              return { ...experiment, ...MIDNIGHT_ISLAND_LINK_AND_COVER };
            }
            if (experiment.id === 'fanchu' && experiment.emoji === '🐑') {
              return { ...experiment, emoji: '🌿' };
            }
            if (experiment.id === 'voice-purifier') {
              return {
                ...experiment,
                coverImage: experiment.coverImage || VOICE_PURIFIER_ASSETS.coverImage,
                mediaItems: experiment.mediaItems?.length ? experiment.mediaItems : VOICE_PURIFIER_ASSETS.mediaItems,
              };
            }
            if (experiment.id === 'shatter-reconstruct') {
              return { ...experiment, ...SHATTER_RECONSTRUCT_PATCH };
            }
            if (TOY_INTRO_PATCHES[experiment.id]) {
              return {
                ...experiment,
                ...TOY_INTRO_PATCHES[experiment.id],
                links: experiment.links?.length ? experiment.links : TOY_INTRO_PATCHES[experiment.id].links,
                mediaItems: experiment.mediaItems?.length
                  ? experiment.mediaItems
                  : TOY_INTRO_PATCHES[experiment.id].mediaItems,
              };
            }
            return experiment;
          });
          if (!items.some((e) => e.id === 'voice-purifier')) {
            const voicePurifier = INITIAL_EXPERIMENTS.find((e) => e.id === 'voice-purifier');
            if (voicePurifier) items.push(voicePurifier);
          }
          setExperiments(sortByTimeframeDesc(items));
        }
      },
      (error) => {
        console.error('Firestore experiments listener error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for About Data
  useEffect(() => {
    const aboutRef = doc(db, 'content', 'about');
    const unsubscribe = onSnapshot(
      aboutRef,
      async (snapshot) => {
        if (!snapshot.exists()) {
          setAboutSummary(INITIAL_ABOUT_SUMMARY);
          setTimelineData(INITIAL_TIMELINE);
          setSkillGroups(INITIAL_SKILLS);
        } else {
          const data = snapshot.data();
          if (data.summary) setAboutSummary(data.summary);
          if (data.timeline) setTimelineData(data.timeline);
          if (data.skills) setSkillGroups(data.skills);
        }
      },
      (error) => {
        console.error('Firestore about listener error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for Mind Data
  useEffect(() => {
    const mindRef = doc(db, 'content', 'mind');
    const unsubscribe = onSnapshot(
      mindRef,
      async (snapshot) => {
        if (!snapshot.exists()) {
          setBrainNodes(INITIAL_READING ? DEFAULT_BRAIN_NODES : []);
          setReadingList(INITIAL_READING);
          setMiniEssays(INITIAL_ESSAYS);
          setFutureTags(INITIAL_FUTURE_TAGS);
        } else {
          const data = snapshot.data();
          if (data.brainNodes) setBrainNodes(data.brainNodes);
          if (data.readingList) {
            // Auto-migrate: add missing new books (book-5 to book-8)
            const books: BookItem[] = data.readingList;
            const existingIds = new Set(books.map((b: BookItem) => b.id));
            const newBookIds = ['book-5', 'book-6', 'book-7', 'book-8'];
            const needsMigration = newBookIds.some(id => !existingIds.has(id));
            if (needsMigration) {
              const seedBooks = INITIAL_READING.filter(b => newBookIds.includes(b.id));
              const merged = [...books, ...seedBooks.filter(b => !existingIds.has(b.id))];
              setReadingList(merged);
              // Persist to Firestore
              setDoc(mindRef, { ...data, readingList: merged }, { merge: true }).catch(() => {});
            } else {
              setReadingList(books);
            }
          }
          if (data.miniEssays) setMiniEssays(data.miniEssays);
          if (data.futureTags) setFutureTags(data.futureTags);
        }
      },
      (error) => {
        console.error('Firestore mind listener error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for Questions
  useEffect(() => {
    const questionsRef = collection(db, 'questions');
    const unsubscribe = onSnapshot(
      questionsRef,
      async (snapshot) => {
        if (snapshot.empty) {
          setQuestions(DEFAULT_QUESTIONS);
        } else {
          const items: MindQuestion[] = snapshot.docs.map((d) => d.data() as MindQuestion);
          setQuestions(items);
        }
      },
      (error) => {
        console.error('Firestore questions listener error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for Easter Eggs
  useEffect(() => {
    const easterEggsRef = doc(db, 'content', 'easterEggs');
    const unsubscribe = onSnapshot(
      easterEggsRef,
      async (snapshot) => {
        if (!snapshot.exists()) {
          setEasterEggs(INITIAL_EASTER_EGGS);
        } else {
          const data = snapshot.data();
          if (data && Array.isArray(data.items)) {
            setEasterEggs(data.items);
          }
        }
      },
      (error) => {
        console.error('Firestore easterEggs listener error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time listener for Ideas
  useEffect(() => {
    const ideasRef = collection(db, 'ideas');
    const unsubscribe = onSnapshot(
      ideasRef,
      async (snapshot) => {
        if (snapshot.empty) {
          setIdeas(INITIAL_IDEAS);
        } else {
          const items: IdeaItem[] = snapshot.docs.map((d) => d.data() as IdeaItem);
          setIdeas(items);
        }
      },
      (error) => {
        console.error('Firestore ideas listener error:', error);
      }
    );
    return () => unsubscribe();
  }, []);

  const saveIdea = async (idea: IdeaItem): Promise<boolean> => {
    try {
      await setDoc(doc(db, 'ideas', idea.id), stripUndefined(idea));
      return true;
    } catch (e) {
      console.error('Error saving idea to Firestore:', e);
      return false;
    }
  };

  const deleteIdea = async (id: string): Promise<boolean> => {
    setIdeas((prev) => prev.filter((i) => i.id !== id));
    try {
      await deleteDoc(doc(db, 'ideas', id));
      return true;
    } catch (e) {
      console.error('Error deleting idea from Firestore:', e);
      return false;
    }
  };

  const saveEasterEgg = async (egg: EasterEggItem) => {
    const exists = easterEggs.some((item) => item.id === egg.id);
    const updatedList = exists
      ? easterEggs.map((item) => (item.id === egg.id ? egg : item))
      : [egg, ...easterEggs];
    setEasterEggs(updatedList);
    try {
      await setDoc(doc(db, 'content', 'easterEggs'), { items: updatedList });
    } catch (e) {
      console.error('Error saving easter egg to Firestore:', e);
    }
  };

  const deleteEasterEgg = async (id: string) => {
    const updatedList = easterEggs.filter((item) => item.id !== id);
    setEasterEggs(updatedList);
    try {
      await setDoc(doc(db, 'content', 'easterEggs'), { items: updatedList });
    } catch (e) {
      console.error('Error deleting easter egg from Firestore:', e);
    }
  };

  const resetEasterEggs = async () => {
    setEasterEggs(INITIAL_EASTER_EGGS);
    try {
      await setDoc(doc(db, 'content', 'easterEggs'), { items: INITIAL_EASTER_EGGS });
    } catch (e) {
      console.error('Error resetting easter eggs to Firestore:', e);
    }
  };

  const stripUndefined = (obj: any): any => JSON.parse(JSON.stringify(obj));

  const saveProject = async (project: ProjectItem): Promise<boolean> => {
    const prev = projects;
    setProjects((prevList) => {
      const exists = prevList.some((p) => p.id === project.id);
      return exists ? prevList.map((p) => (p.id === project.id ? project : p)) : [project, ...prevList];
    });
    try {
      await setDoc(doc(db, 'projects', project.id), stripUndefined(project));
      return true;
    } catch (e) {
      console.error('Error saving project to Firestore:', e);
      setProjects(prev);
      return false;
    }
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    const prev = projects;
    setProjects((prevList) => prevList.filter((p) => p.id !== id));
    try {
      await deleteDoc(doc(db, 'projects', id));
      return true;
    } catch (e) {
      console.error('Error deleting project from Firestore:', e);
      setProjects(prev);
      return false;
    }
  };

  const saveExperiment = async (experiment: ExperimentItem): Promise<boolean> => {
    const prev = experiments;
    setExperiments((prevList) => {
      const exists = prevList.some((exp) => exp.id === experiment.id);
      return exists ? prevList.map((exp) => (exp.id === experiment.id ? experiment : exp)) : [experiment, ...prevList];
    });
    try {
      await setDoc(doc(db, 'experiments', experiment.id), stripUndefined(experiment));
      return true;
    } catch (e) {
      console.error('Error saving experiment to Firestore:', e);
      setExperiments(prev);
      return false;
    }
  };

  const deleteExperiment = async (id: string): Promise<boolean> => {
    const prev = experiments;
    setExperiments((prevList) => prevList.filter((e) => e.id !== id));
    try {
      await deleteDoc(doc(db, 'experiments', id));
      return true;
    } catch (e) {
      console.error('Error deleting experiment from Firestore:', e);
      setExperiments(prev);
      return false;
    }
  };

  const saveAboutSummary = async (summary: AboutSummary) => {
    setAboutSummary(summary);
    try {
      await setDoc(doc(db, 'content', 'about'), { summary }, { merge: true });
    } catch (e) {
      console.error('Error saving about summary:', e);
    }
  };

  const saveTimelineData = async (timeline: TimelineItem[]) => {
    setTimelineData(timeline);
    try {
      await setDoc(doc(db, 'content', 'about'), { timeline }, { merge: true });
    } catch (e) {
      console.error('Error saving timeline data:', e);
    }
  };

  const saveSkillGroups = async (skills: SkillGroup[]) => {
    setSkillGroups(skills);
    try {
      await setDoc(doc(db, 'content', 'about'), { skills }, { merge: true });
    } catch (e) {
      console.error('Error saving skill groups:', e);
    }
  };

  const saveBrainNodes = async (nodes: BrainNode[]) => {
    setBrainNodes(nodes);
    try {
      await setDoc(doc(db, 'content', 'mind'), { brainNodes: nodes }, { merge: true });
    } catch (e) {
      console.error('Error saving brain nodes:', e);
    }
  };

  const saveReadingList = async (list: BookItem[]) => {
    setReadingList(list);
    try {
      await setDoc(doc(db, 'content', 'mind'), { readingList: list }, { merge: true });
    } catch (e) {
      console.error('Error saving reading list:', e);
    }
  };

  const saveMiniEssays = async (essays: MiniEssay[]) => {
    setMiniEssays(essays);
    try {
      await setDoc(doc(db, 'content', 'mind'), { miniEssays: essays }, { merge: true });
    } catch (e) {
      console.error('Error saving mini essays:', e);
    }
  };

  const saveQuestion = async (q: MindQuestion) => {
    setQuestions((prev) => {
      const exists = prev.some((item) => item.id === q.id);
      return exists ? prev.map((item) => (item.id === q.id ? q : item)) : [q, ...prev];
    });
    try {
      await setDoc(doc(db, 'questions', q.id), stripUndefined(q));
    } catch (e) {
      console.error('Error saving question:', e);
    }
  };

  const deleteQuestion = async (id: string) => {
    setQuestions((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteDoc(doc(db, 'questions', id));
    } catch (e) {
      console.error('Error deleting question:', e);
    }
  };

  const addCommentToQuestion = async (questionId: string, author: string, content: string) => {
    const newComment: MindComment = {
      id: `comment-${Date.now()}`,
      author: author.trim() || '热心访客',
      content: content.trim(),
      createdAt: new Date()
        .toLocaleString('zh-CN', {
          hour12: false,
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
        .replace(/\//g, '.'),
    };

    const targetQuestion = questions.find((q) => q.id === questionId);
    if (!targetQuestion) return;

    const updatedQuestion = {
      ...targetQuestion,
      comments: [...(targetQuestion.comments || []), newComment],
    };

    await saveQuestion(updatedQuestion);
  };

  const saveFutureTags = async (tags: string[]) => {
    setFutureTags(tags);
    try {
      await setDoc(doc(db, 'content', 'mind'), { futureTags: tags }, { merge: true });
    } catch (e) {
      console.error('Error saving future tags:', e);
    }
  };

  const resetAllData = async () => {
    try {
      const batch = writeBatch(db);
      INITIAL_PROJECTS.forEach((p) => {
        batch.set(doc(db, 'projects', p.id), p);
      });
      INITIAL_EXPERIMENTS.forEach((exp) => {
        batch.set(doc(db, 'experiments', exp.id), exp);
      });
      batch.set(doc(db, 'content', 'about'), {
        summary: INITIAL_ABOUT_SUMMARY,
        timeline: INITIAL_TIMELINE,
        skills: INITIAL_SKILLS,
      });
      batch.set(doc(db, 'content', 'mind'), {
        brainNodes: DEFAULT_BRAIN_NODES,
        readingList: INITIAL_READING,
        miniEssays: INITIAL_ESSAYS,
        futureTags: INITIAL_FUTURE_TAGS,
      });
      await batch.commit();
    } catch (e) {
      console.error('Error resetting data in Firestore:', e);
    }
  };

  const importJsonData = async (projectsJson: string, experimentsJson?: string): Promise<boolean> => {
    try {
      const batch = writeBatch(db);
      if (projectsJson.trim()) {
        const parsedP: ProjectItem[] = JSON.parse(projectsJson);
        if (Array.isArray(parsedP)) {
          parsedP.forEach((p) => {
            if (p.id) batch.set(doc(db, 'projects', p.id), p);
          });
        }
      }
      if (experimentsJson && experimentsJson.trim()) {
        const parsedE: ExperimentItem[] = JSON.parse(experimentsJson);
        if (Array.isArray(parsedE)) {
          parsedE.forEach((e) => {
            if (e.id) batch.set(doc(db, 'experiments', e.id), e);
          });
        }
      }
      await batch.commit();
      return true;
    } catch (e) {
      console.error('JSON import error:', e);
      return false;
    }
  };

  const exportAllJson = () => {
    return {
      projects: JSON.stringify(projects, null, 2),
      experiments: JSON.stringify(experiments, null, 2),
    };
  };

  const exportAllSeed = () => {
    return JSON.stringify({
      projects, experiments, about: aboutSummary, timeline: timelineData,
      skills: skillGroups, mind: { brainNodes, readingList, miniEssays, futureTags },
      questions, ideas, easterEggs,
    }, null, 2);
  };

  return (
    <PortfolioContext.Provider
      value={{
        projects,
        experiments,
        aboutSummary,
        timelineData,
        skillGroups,
        brainNodes,
        readingList,
        miniEssays,
        futureTags,
        questions,
        easterEggs,
        ideas,
        saveIdea,
        deleteIdea,
        isAdminMode,
        setIsAdminMode,
        loginAdmin,
        logoutAdmin,
        openAdminLogin,
        setOpenAdminLogin,
        saveProject,
        deleteProject,
        saveExperiment,
        deleteExperiment,
        saveAboutSummary,
        saveTimelineData,
        saveSkillGroups,
        saveBrainNodes,
        saveReadingList,
        saveMiniEssays,
        saveFutureTags,
        saveQuestion,
        deleteQuestion,
        addCommentToQuestion,
        saveEasterEgg,
        deleteEasterEgg,
        resetEasterEggs,
        resetAllData,
        importJsonData,
        exportAllJson,
        exportAllSeed,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
