import { ExperimentItem } from '../types';

export const BRAIN_BUS_DOWNLOAD_URL = 'https://1569601841-cloud.github.io/brain-bus/download/';

export const MIDNIGHT_ISLAND_LINK_AND_COVER = {
  externalUrl: 'https://mp.weixin.qq.com/s/I2dbWYA7r3bW-bQnqFossg',
  coverImage: `${import.meta.env.BASE_URL}play-covers/midnight-island.jpg`,
};

export const VOICE_PURIFIER_ASSETS = {
  coverImage: `${import.meta.env.BASE_URL}play-covers/voice-purifier-v1.jpg`,
  mediaItems: [
    {
      id: 'vp-views',
      type: 'image' as const,
      url: `${import.meta.env.BASE_URL}project-media/voice-purifier/views.png`,
      alt: '净话器多角度造型视图',
      caption: '净话器多角度造型视图（透视 / 正视 / 侧视 / 背面滑钮）',
    },
    {
      id: 'vp-variants',
      type: 'image' as const,
      url: `${import.meta.env.BASE_URL}project-media/voice-purifier/variants.png`,
      alt: '净话器线稿结构与配色方案',
      caption: '线稿结构与三款低饱和度配色方案',
    },
    {
      id: 'vp-wiring',
      type: 'image' as const,
      url: `${import.meta.env.BASE_URL}project-media/voice-purifier/wiring.jpg`,
      alt: '净话器二代圆扇版内部走线示意',
      caption: '二代圆扇版桌面样机内部走线与结构示意',
    },
    {
      id: 'vp-pcb',
      type: 'image' as const,
      url: `${import.meta.env.BASE_URL}project-media/voice-purifier/pcb.jpg`,
      alt: '净话器驱动板位与三件式打印外壳装配',
      caption: '驱动板位、可拆接头与三件式 PA12 3D 打印外壳装配',
    },
  ],
};

export const SHATTER_RECONSTRUCT_PATCH = {
  timeframe: '2026.07 - 2026.12',
  description:
    '随机生成的容器，可能是期待、希望的容器，也可能是焦虑、不安的容器。摔碎后会炸开一地彩色小花；新版已迭代支持摄像头隔空手势捏摔与真实烟花音效。',
  techStack: ['p5.js', 'MediaPipe 手势识别', 'Web Audio'],
  coverImage: `${import.meta.env.BASE_URL}project-media/shatter-reconstruct/cover.png`,
  links: [
    {
      id: 'po-gesture-v2',
      label: '新版 · 手势互动版',
      url: 'https://1569601841-cloud.github.io/po-shuai-gesture/',
      image: `${import.meta.env.BASE_URL}project-media/shatter-reconstruct/cover.png`,
    },
    {
      id: 'link-1786807098377',
      label: '初版 · p5.js 网页版',
      url: 'https://editor.p5js.org/1569601841/full/53K_ht2JE',
      image: `${import.meta.env.BASE_URL}project-media/shatter-reconstruct/cover.png`,
    },
  ],
  mediaItems: [
    {
      id: 'po-shot-1',
      type: 'image' as const,
      url: `${import.meta.env.BASE_URL}project-media/shatter-reconstruct/shot-1.png`,
      alt: '破罐子Po摔画面 1',
    },
    {
      id: 'po-shot-2',
      type: 'image' as const,
      url: `${import.meta.env.BASE_URL}project-media/shatter-reconstruct/shot-2.png`,
      alt: '破罐子Po摔画面 2',
    },
  ],
  caseLayout: [
    { id: 'po-shot-1', half: true },
    { id: 'po-shot-2', half: true },
  ],
};

export const TOY_INTRO_PATCHES: Record<string, Partial<ExperimentItem>> = {
  fangyangde: {
    links: [
      {
        id: 'fangyangde-download',
        label: '打开桌面牧场下载页',
        url: 'https://1569601841-cloud.github.io/fangyangde-mac/',
      },
    ],
    mediaItems: [
      {
        id: 'fy-web',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/fangyangde/web.jpg`,
        alt: '桌面牧场官网与桌面交互预览',
        caption: '桌面牧场官网与交互说明',
      },
      {
        id: 'fy-collie',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/fangyangde/collie.jpg`,
        alt: '边牧巡逻实机渲染',
        caption: '牧羊犬实机渲染',
      },
      {
        id: 'fy-whistle',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/fangyangde/whistle.jpg`,
        alt: '吹哨集合小羊实机渲染',
        caption: '吹哨集合文件羊群',
      },
    ],
  },
  moyushi: {
    links: [
      {
        id: 'moyushi-play',
        label: '打开摸鱼诗在线玩',
        url: 'https://keyboard-fishing.vercel.app/',
      },
    ],
    mediaItems: [
      {
        id: 'my-cover',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/moyushi/cover.jpg`,
        alt: '摸鱼诗展示封面',
        caption: '假装在打字，其实在键盘里钓鱼凑诗',
      },
    ],
  },
  fanchu: {
    links: [
      {
        id: 'fanchu-play',
        label: '打开把这些都喂给羊',
        url: 'https://1569601841-cloud.github.io/sheep-garden/',
      },
    ],
    mediaItems: [
      {
        id: 'fc-shot-1',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/fanchu/shot-1.jpg`,
        alt: '把这些都喂给羊画面 1',
      },
      {
        id: 'fc-shot-2',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/fanchu/shot-2.jpg`,
        alt: '把这些都喂给羊画面 2',
      },
    ],
    caseLayout: [
      { id: 'fc-shot-1', half: true },
      { id: 'fc-shot-2', half: true },
    ],
  },
  'brain-bus': {
    links: [
      {
        id: 'brain-bus-download',
        label: '打开大脑巴士下载页',
        url: BRAIN_BUS_DOWNLOAD_URL,
      },
    ],
    mediaItems: [
      {
        id: 'bb-desktop',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/brain-bus/desktop.jpg`,
        alt: '大脑巴士桌面端界面',
        caption: '桌面端行程与席位界面',
      },
      {
        id: 'bb-journey',
        type: 'image',
        url: `${import.meta.env.BASE_URL}project-media/brain-bus/journey.jpg`,
        alt: '大脑巴士行程记录视图',
        caption: '每日行程与发车记录',
      },
    ],
  },
};

export const EXPERIMENTS_DATA: ExperimentItem[] = [
  {
    "id": "fangyangde",
    "title": "桌面牧场",
    "subtitle": "Mac 桌面应用",
    "timeframe": "2026.12",
    "emoji": "🐏",
    "tags": [
      "Mac 应用",
      "桌面宠物",
      "Swift"
    ],
    "techStack": [
      "Swift",
      "AppKit"
    ],
    "description": "照片、PDF、文件夹各变成一只小羊，在桌面上闲逛。找文件时吹个口哨，它们就集合。",
    "heroTitle": "让文件在桌面吃草",
    "heroHighlight": "吹声口哨就集合",
    "demoType": "photo_gallery",
    "coverImage": `${import.meta.env.BASE_URL}play-covers/fangyangde-v2.png`,
    "externalUrl": "https://1569601841-cloud.github.io/fangyangde-mac/",
    ...TOY_INTRO_PATCHES.fangyangde
  },
  {
    "id": "moyushi",
    "title": "摸鱼诗",
    "subtitle": "键盘小游戏",
    "timeframe": "2026.11 - 2026.12",
    "emoji": "🐟",
    "tags": [
      "小游戏",
      "键盘交互",
      "无用之用"
    ],
    "techStack": [
      "JavaScript",
      "Web Audio"
    ],
    "description": "假装在打字，其实在钓鱼。等鱼游进键帽，敲下那个键，五个词凑成一首诗。",
    "heroTitle": "假装打字，其实在摸鱼",
    "heroHighlight": "游成一首诗",
    "demoType": "photo_gallery",
    "coverImage": `${import.meta.env.BASE_URL}play-covers/moyushi-v2.png`,
    "externalUrl": "https://keyboard-fishing.vercel.app/",
    ...TOY_INTRO_PATCHES.moyushi
  },
  {
    "id": "fanchu",
    "title": "把这些都喂给羊",
    "subtitle": "文字玩具",
    "timeframe": "2026.10 - 2026.12",
    "emoji": "🌿",
    "tags": [
      "文字交互",
      "小玩具",
      "无用之用"
    ],
    "techStack": [
      "Canvas",
      "JavaScript"
    ],
    "description": "打一行字，羊走过来把字吃掉，嚼两下再吐出来。",
    "heroTitle": "把这些喂给羊",
    "heroHighlight": "吃掉，再吐出来",
    "demoType": "photo_gallery",
    "coverImage": `${import.meta.env.BASE_URL}play-covers/sheep-v2.png`,
    "externalUrl": "https://1569601841-cloud.github.io/sheep-garden/",
    ...TOY_INTRO_PATCHES.fanchu
  },
  {
    "id": "brain-bus",
    "title": "大脑巴士",
    "subtitle": "像素待办",
    "timeframe": "2026.06 - 2026.12",
    "emoji": "🚌",
    "tags": [
      "像素风",
      "任务管理",
      "小应用"
    ],
    "techStack": [
      "JavaScript",
      "Canvas"
    ],
    "description": "待办席位由今天的精力决定，坐满就发车。",
    "heroTitle": "你的大脑超载啦？",
    "heroHighlight": "坐满就发车",
    "demoType": "photo_gallery",
    "coverImage": `${import.meta.env.BASE_URL}play-covers/brainbus-v2.png`,
    "externalUrl": BRAIN_BUS_DOWNLOAD_URL,
    ...TOY_INTRO_PATCHES['brain-bus']
  },
  {
    "tags": [
      "思辨设计",
      "互动装置",
      "硬件原型"
    ],
    "demoType": "voice_purifier",
    "description": "面向家庭语言环境的思辨互动装置：实时拾音识别负面情绪语言，通过语义转译与柔和语音播报把情绪污染「净化」为温和表达；已从网页原型推进至 ESP32 二代内胆与 3D 打印圆扇外壳样机。",
    "subtitle": "互动装置",
    "timeframe": "2025.09 - 2026.12",
    "heroHighlight": "吸入恶意 释放善意",
    "heroTitle": "一台处理语言污染的机器？",
    "emoji": "🌬️",
    "techStack": [
      "ESP32 / Arduino",
      "3D 打印外壳",
      "语音识别 + TTS",
      "语义策略引擎"
    ],
    "title": "净话器",
    "id": "voice-purifier",
    ...VOICE_PURIFIER_ASSETS
  },
  {
    "heroTitle": "破罐子怎么摔？",
    "subtitle": "数字艺术",
    "demoType": "vase_shatter",
    "tags": [
      "数字艺术",
      "概念设计",
      "P5.JS"
    ],
    "heroHighlight": "Pong的一声摔碎它！",
    "id": "shatter-reconstruct",
    "emoji": "🏺",
    "title": "破罐子Po摔",
    ...SHATTER_RECONSTRUCT_PATCH
  },
  {
    "demoType": "voice_purifier",
    "id": "midnight-island",
    "heroHighlight": "躲在了今天与明天之间的孤岛",
    "heroTitle": "零点后还没睡的人？",
    "techStack": [
      "Procreate",
      "iPad Draw",
      "Digital Comic"
    ],
    "timeframe": "2024.06 ",
    "title": "零点后的孤岛",
    "emoji": "🎨",
    "description": "深夜零点后的城市角落，每个人都是一座小岛。",
    "mediaItems": [],
    "tags": [
      "板绘条漫",
      "日常碎碎念",
      "插画"
    ],
    "subtitle": "手绘条漫",
    ...MIDNIGHT_ISLAND_LINK_AND_COVER
  }
];
