import { BookItem, MiniEssay } from '../types';

export const READING_LIST: BookItem[] = [
  {
    "title": "《设计心理学：情感设计》",
    "coverColor": "#F59E0B",
    "rating": 5,
    "quote": "”有吸引力的东西确实更好用——它们让人感觉良好，从而让人们更具创造性地思考解决方案。”",
    "tag": "体验设计",
    "takeaway": "情感化设计的三个层次：本能层（外观）、行为层（使用愉悦）、反思层（自我认同）。好设计在三个层次上同时打动用户。",
    "id": "book-5",
    "author": "Don Norman"
  },
  {
    "quote": "”设计不必总是提供答案，有时提出一个好问题比给出解决方案更有价值。”",
    "author": "Anthony Dunne & Fiona Raby",
    "coverColor": "#8B5CF6",
    "id": "book-6",
    "title": "《批判性设计及其语境》",
    "takeaway": "设计不只是解决问题，还可以提出问题。批判性设计通过虚构场景挑战我们对科技与未来的固有假设。",
    "rating": 5,
    "tag": "思辨设计"
  },
  {
    "tag": "设计思维",
    "title": "《设计思维：整合创新用户体验与品牌价值》",
    "takeaway": "设计思维的终极目标是将用户体验洞察转化为品牌商业价值，让设计从成本中心变为增长引擎。",
    "author": "Thomas Lockwood",
    "coverColor": "#06B6D4",
    "id": "book-7",
    "rating": 5,
    "quote": "”设计思维不是设计师的专利，而是整个组织理解用户、定义问题和创造价值的共同语言。”"
  },
  {
    "title": "《创意行为：存在即答案》",
    "id": "book-8",
    "rating": 5,
    "quote": "”创造力不是我们做的事，而是我们存在的方式。当你把自己调整到接收状态时，宇宙会源源不断地给你灵感。”",
    "takeaway": "创造力不是一种技能，而是一种存在方式。安静下来，倾听世界给你的信号，创意自然流淌。",
    "coverColor": "#EF4444",
    "author": "Rick Rubin",
    "tag": "创意哲学"
  }
];

export const MINI_ESSAYS: MiniEssay[] = [
  {
    "tags": [
      "AIGC",
      "Vibe Coding",
      "创意教练"
    ],
    "id": "essay-1",
    "category": "AIGC与技术",
    "fullContent": [
      "你一个广告学与服务设计背景的人，为什么要折腾，因为以前策划人的灵感只能停留在 50 页精美的 PPT 里，需要漫长的排期才能被程序员落地；而现在，通过 AI 协同（Vibe Coding），我可以在半天时间内把一个抽象的概念（比如“语音净化器”）直接拉出可交互的代码原型。",
      "从 PPT 提报到原型验证，这不仅仅是效率的提升，更是创意话语权的跃迁。未来的创意教练，一定是懂商业洞察、懂体验设计，还能手把手用技术把梦做出来的人。"
    ],
    "excerpt": "在 AI 大模型爆发的今天，创意策划与代码之间的墙已经被彻底推倒。Vibe Coding 不仅仅是写代码，更是用自然语言赋予灵感生命力的魔法。",
    "date": "2026.02.10",
    "title": "写在 Vibe Coding 时代：策划人为什么需要会敲代码？"
  }
];

export const FUTURE_TAGS = [
  "#创意工作坊",
  "#AIGC",
  "#批判性设计",
  "#服务设计",
  "#情感设计",
  "#艺术设计思维",
  "#头脑风暴"
];
