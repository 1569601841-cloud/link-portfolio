import { TimelineItem, SkillGroup } from '../types';

export const ABOUT_SUMMARY = {
  "email": "1569601841@qq.com",
  "slogan": "Linking Ideas, Feeding Curiosity.",
  "name": "林克檑",
  "photoUrl": "",
  "portfolioUrl": "https://docs.qq.com/pdf/DR1pHQkxHZUNORUFq",
  "location": "广东·珠海",
  "social": {
    "github": "github.com/link-idea",
    "jike": "Link林克檑",
    "xiaohongshu": "@lll"
  },
  "title": "#创意策划 #服务设计 #AI试用中",
  "birthYear": "2001.07",
  "graduationDate": "2028.06",
  "bio": "本人具备广告创意策划与服务设计背景，曾参与品牌营销、周边文创、新媒体内容等项目策划，擅长提炼创意概念，并转化为文案、传播方案、产品与服务体验等，同时也具备AIGC与vibe coding 工具应用能力。",
  "phone": "13587986081",
  "internshipAvailability": "可实习3个月以上"
};

export const TIMELINE_DATA: TimelineItem[] = [
  {
    "role": "服务设计",
    "highlights": [
      "主修课程：艺术设计思维、服务设计研究、视觉传达设计、产品系统设计、数字体验设计、设计人类学、艺术与发展心理学、现代美育理论、未来美学研究、场景营造与叙事、时尚生活系统设计、艺术疗愈",
      "研究方向：情感设计、儿童博物馆展项设计、策展与文创产品设计"
    ],
    "type": "academic",
    "institution": "北京师范大学 硕士",
    "period": "2025.09 - 2028.06"
  },
  {
    "role": "创意策划 · 资深文案",
    "highlights": [
      "主要客户：参与星巴克、阿斯利康（医药）、天然百利（猫粮）等知名品牌的营销传播项目，种类覆盖整合营销传播、周边产品设计与创意传播、展会装置与活动策划、企业活动传播等，累计落地项目 20+",
      "方案策划：拆解需求简报、完成市场调研与消费者洞察，提出相应的洞察与策略、主题概念演绎、创意传播形式，撰写具体策划方案，多次作为主创进行提报赢得比稿项目",
      "内容制作：撰写创意文案协助设计师与制作公司完成传播物料落地，如长图文、视频脚本、海报等"
    ],
    "type": "career",
    "period": "2023.06 - 2026.05",
    "institution": "上海安知广告有限公司"
  },
  {
    "type": "academic",
    "role": "广告学 · 工商管理",
    "period": "2019.09 - 2023.06",
    "highlights": [
      "主修课程：广告创意与策划、消费者心理学、传播学、社会调查方法、广告摄影、音视频编辑、计算广告",
      "获奖荣誉：第32届金犊奖国际竞赛金奖 2 项，兰州大学校级优秀学生干部、优秀共青团员、校级奖学金"
    ],
    "institution": "兰州大学 学士"
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    "category": "创意策划与品牌策略",
    "skills": [
      {
        "name": "整合营销方案 (IMC)",
        "level": 95,
        "tags": [
          "策略",
          "比稿Pitch",
          "星巴克项目"
        ]
      },
      {
        "level": 92,
        "tags": [
          "长图文",
          "视频脚本",
          "活动策划"
        ],
        "name": "洞察拆解与创意文案"
      },
      {
        "name": "周边文创与展会装置",
        "tags": [
          "周边产品",
          "装置体验",
          "落地20+"
        ],
        "level": 90
      }
    ]
  },
  {
    "category": "服务设计与体验创新",
    "skills": [
      {
        "tags": [
          "用户旅程",
          "情感设计",
          "服务蓝图"
        ],
        "level": 92,
        "name": "设计思维 & 触点规划"
      },
      {
        "name": "策展与博物馆展项设计",
        "level": 88,
        "tags": [
          "儿童博物馆",
          "文创体验"
        ]
      },
      {
        "name": "数字体验与交互原型",
        "level": 90,
        "tags": [
          "产品系统",
          "场景叙事"
        ]
      }
    ]
  },
  {
    "skills": [
      {
        "tags": [
          "中国网191条",
          "微信公众号"
        ],
        "level": 95,
        "name": "新媒体运营与短视频制作"
      },
      {
        "tags": [
          "Gemini API",
          "React",
          "Rapid Prototype"
        ],
        "name": "AIGC 提效 & Vibe Coding",
        "level": 90
      },
      {
        "tags": [
          "SVG互动",
          "海报长图",
          "摄影剪辑"
        ],
        "name": "视觉设计与多媒体表达",
        "level": 88
      }
    ],
    "category": "新媒体 & AIGC / Vibe Coding"
  }
];

export interface CapabilityGroup {
  category: string;
  items: string[];
}

export interface ServedBrand {
  id: string;
  name: string;
  en: string;
  logo?: string;
}

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    category: '创意文案',
    items: ['创意洞察', 'Big Idea', 'Slogan', 'Manifesto', 'Naming', '社媒文案'],
  },
  {
    category: '品牌营销',
    items: ['品牌定位', 'CIS', '品牌与产品命名', '周边营销', 'TVC 与短视频策划', '展会互动'],
  },
  {
    category: '体验与服务设计',
    items: ['设计思维', '同理心地图', 'HMW', '用户旅程', '服务蓝图', '共创工作坊'],
  },
  {
    category: '工具与原型',
    items: ['PS', '秀米', 'Figma', '剪映', 'AI 工作流', '原型开发（小红书小工具 / App / 单片机交互）'],
  },
];

export const XIAOHONGSHU_URL = 'https://www.xiaohongshu.com/user/profile/5fd2e77c0000000001002331';

export const SERVED_BRANDS: ServedBrand[] = [
  { id: 'starbucks', name: '星巴克', en: 'STARBUCKS', logo: 'brand-logos/starbucks.svg' },
  { id: 'instinct', name: '天然百利', en: 'Instinct', logo: 'brand-logos/instinct.png' },
  { id: 'watsons', name: '屈臣氏', en: 'watsons', logo: 'brand-logos/watsons.png' },
  { id: 'budweiser', name: '百威', en: 'Budweiser', logo: 'brand-logos/budweiser.png' },
  { id: 'durex', name: '杜蕾斯', en: 'durex', logo: 'brand-logos/durex.svg' },
  { id: 'astrazeneca', name: '阿斯利康', en: 'AstraZeneca', logo: 'brand-logos/astrazeneca.svg' },
];
