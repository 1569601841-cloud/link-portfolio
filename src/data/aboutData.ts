import { TimelineItem, SkillGroup } from '../types';

export const ABOUT_SUMMARY = {
  name: '林克檑',
  title: '创意策划人 · 服务设计师 · AIGC / Vibe Coding AI试用中',
  birthYear: '2001.07.17',
  slogan: 'Linking Ideas, Feeding Curiosity.',
  bio: '本人具备广告创意策划与服务设计背景，曾参与品牌营销、周边文创、新媒体内容等项目策划，擅长提炼创意概念，并转化为文案、传播方案、产品与服务体验等，同时也具备AIGC与vibe coding 工具应用能力。',
  location: '广东·珠海',
  phone: '13587986081',
  email: '1569601841@qq.com',
  photoUrl: '',
  portfolioUrl: 'https://docs.qq.com/pdf/DR1pHQkxHZUNORUFq',
  graduationDate: '2028.06',
  internshipAvailability: '可实习3个月以上',
  social: {
    xiaohongshu: 'Link_创意脑回路',
    jike: 'Link林克檑',
    github: 'github.com/link-idea'
  }
};

export const TIMELINE_DATA: TimelineItem[] = [
  {
    period: '2025.09 - 2028.06',
    institution: '北京师范大学 (硕士)',
    role: '服务设计 | 未来设计学院 (珠海)',
    type: 'academic',
    highlights: [
      '主修课程：艺术设计思维、服务设计研究、视觉传达设计、产品系统设计、数字体验设计、设计人类学、艺术与发展心理学、现代美育理论、未来美学研究、场景营造与叙事、时尚生活系统设计、艺术疗愈',
      '研究方向：情感设计、儿童博物馆展项设计、策展与文创产品设计'
    ]
  },
  {
    period: '2023.06 - 2026.05',
    institution: '上海安知广告有限公司',
    role: '创意策划 / 资深文案 (上海/线上)',
    type: 'career',
    highlights: [
      '主要客户：参与星巴克、阿斯利康（医药）、天然百利（猫粮）等知名品牌的营销传播项目，种类覆盖整合营销传播、周边产品设计与创意传播、展会装置与活动策划、企业活动传播等，累计落地项目 20+',
      '方案策划：拆解需求简报、完成市场调研与消费者洞察，提出相应的洞察与策略、主题概念演绎、创意传播形式，撰写具体策划方案，多次作为主创进行提报赢得比稿项目',
      '内容制作：撰写创意文案协助设计师与制作公司完成传播物料落地，如长图文、视频脚本、海报等'
    ]
  },
  {
    period: '2022.01 - 2022.06',
    institution: '中国互联网新闻中心 (中国网)',
    role: '短视频策划与制作 (实习/线上)',
    type: 'career',
    highlights: [
      '短视频制作：完成外交新闻快讯文稿整理与事实核查，制作抖音短视频 191 条，平均浏览量达 138w',
      '选题策划与设计：针对农历新年、冬奥会、国礼等时事热点进行选题策划，设计抖音号新年视频背景板'
    ]
  },
  {
    period: '2021.07 - 2021.09',
    institution: '旺旺中时文化传媒有限公司',
    role: '赛事新媒体运营 (实习/北京&上海)',
    type: 'career',
    highlights: [
      '新媒体内容制作：编辑 20 余篇推文、新闻稿、采访稿，完成多次赛事推广活动现场照片拍摄',
      '活动筹备与执行：参与“两岸青年城市体验营”活动策划执行，为京东营销命题创作 4 条创意短视频'
    ]
  },
  {
    period: '2019.09 - 2023.06',
    institution: '兰州大学 (本科)',
    role: '广告学 (新闻与传播学院) & 工商管理辅修 (管理学院)',
    type: 'academic',
    highlights: [
      '主修课程：广告创意与策划、消费者心理学、传播学、社会调查方法、广告摄影、音视频编辑、计算广告',
      '获奖荣誉：第32届金犊奖国际竞赛金奖 2 项，兰州大学校级优秀学生干部、优秀共青团员、校级奖学金'
    ]
  },
  {
    period: '2019.09 - 2022.06',
    institution: '兰州大学“萃英在线” & “西北角”',
    role: '校媒设计部学生负责人 (校园实践)',
    type: 'academic',
    highlights: [
      '推文创作：策划制作 24 篇微信公众号推文，独立完成条漫、长图、SVG 互动等创意形式',
      '选题审校：开发标准选题表模板，优化报题流程，组织 15 次选题会，审校 60 多篇推文确保质量',
      '团队管理：组织完成学院 10+ 项活动平面设计物料制作，负责官方微信运营与设计部门管理'
    ]
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: '创意策划与品牌策略',
    skills: [
      { name: '整合营销方案 (IMC)', level: 95, tags: ['策略', '比稿Pitch', '星巴克项目'] },
      { name: '洞察拆解与创意文案', level: 92, tags: ['长图文', '视频脚本', '活动策划'] },
      { name: '周边文创与展会装置', level: 90, tags: ['周边产品', '装置体验', '落地20+'] }
    ]
  },
  {
    category: '服务设计与体验创新',
    skills: [
      { name: '设计思维 & 触点规划', level: 92, tags: ['用户旅程', '情感设计', '服务蓝图'] },
      { name: '策展与博物馆展项设计', level: 88, tags: ['儿童博物馆', '文创体验'] },
      { name: '数字体验与交互原型', level: 90, tags: ['产品系统', '场景叙事'] }
    ]
  },
  {
    category: '新媒体 & AIGC / Vibe Coding',
    skills: [
      { name: '新媒体运营与短视频制作', level: 95, tags: ['中国网191条', '微信公众号'] },
      { name: 'AIGC 提效 & Vibe Coding', level: 90, tags: ['Gemini API', 'React', 'Rapid Prototype'] },
      { name: '视觉设计与多媒体表达', level: 88, tags: ['SVG互动', '海报长图', '摄影剪辑'] }
    ]
  }
];
