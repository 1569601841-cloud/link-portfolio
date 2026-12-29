export type NavTab = 'home' | 'work' | 'play' | 'mind' | 'about';

export type CategoryTag = '全部' | '商业项目' | '学生作业' | 'AIGC原型' | '服务设计' | '品牌策划' | '文案' | '周边设计' | '包装设计' | '可持续' | '科普设计' | '文创设计';

export interface ProjectMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  alt?: string;
  caption?: string;
}

// Entries without text reference a mediaItems ID. Older exports can omit this list.
export interface CaseLayoutEntry {
  id: string;
  text?: string;
  half: boolean;
}

export interface PortfolioLink {
  id: string;
  url: string;
  label: string;
  image?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: '商业项目' | '学生作业';
  clientOrOrg: string;
  timeframe: string;
  tags: string[];
  summary: string;
  heroTitle?: string;
  heroHighlight?: string;
  background: string;
  solution: string;
  impact: string[];
  emoji: string;
  color: string;
  coverImage?: string;
  coverMediaId?: string;
  mediaItems?: ProjectMediaItem[];
  caseLayout?: CaseLayoutEntry[];
  deliverables?: string[];
  quote?: string;
  links?: PortfolioLink[];
}

export interface ExperimentItem {
  id: string;
  title: string;
  subtitle: string;
  timeframe: string;
  heroTitle?: string;
  heroHighlight?: string;
  tags: string[];
  description: string;
  emoji: string;
  techStack: string[];
  demoType: 'voice_purifier' | 'vase_shatter' | 'comic_strip' | 'photo_gallery';
  interactiveData?: any;
  coverImage?: string;
  coverMediaId?: string;
  mediaItems?: ProjectMediaItem[];
  caseLayout?: CaseLayoutEntry[];
  links?: PortfolioLink[];
  externalUrl?: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  coverColor: string;
  tag: string;
  rating: number;
  takeaway: string;
  quote: string;
}

export interface MiniEssay {
  id: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  fullContent: string[];
}

export interface SnakeFood {
  id: string;
  emoji: string;
  name: string;
  category: string;
  x: number; // percentage or grid coord
  y: number;
  color: string;
  description: string;
  projectId: string;
}

export interface TimelineItem {
  period: string;
  institution: string;
  role: string;
  type: 'academic' | 'career';
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  skills: { name: string; level: number; tags: string[] }[];
}

export interface AboutSummary {
  name: string;
  title: string;
  birthYear: string;
  slogan: string;
  bio: string;
  location: string;
  phone: string;
  email: string;
  photoUrl?: string;
  social: {
    xiaohongshu: string;
    jike: string;
    github: string;
  };
}

export interface BrainNode {
  name: string;
  desc: string;
  color: string;
}

export interface MindComment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface MindQuestion {
  id: string;
  question: string;
  description?: string;
  category?: string;
  createdAt: string;
  comments: MindComment[];
}

export interface IdeaItem {
  id: string;
  content: string;
  author: string;
  createdAt: string;
  isFromAdmin: boolean;
  likes: number;
}

export interface EasterEggItem {
  id: string;
  emoji: string;
  title: string;
  category: string;
  highlight: string;
}
