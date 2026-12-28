import { ExperimentItem } from '../types';

export const BRAIN_BUS_DOWNLOAD_URL = 'https://1569601841-cloud.github.io/brain-bus/download/';

export const MIDNIGHT_ISLAND_LINK_AND_COVER = {
  externalUrl: 'https://mp.weixin.qq.com/s/I2dbWYA7r3bW-bQnqFossg',
  coverImage: `${import.meta.env.BASE_URL}play-covers/midnight-island.jpg`,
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
    "coverImage": "https://1569601841-cloud.github.io/link-portfolio/play-covers/fangyangde-v2.png",
    "externalUrl": "https://1569601841-cloud.github.io/fangyangde-mac/",
    "mediaItems": []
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
    "coverImage": "https://1569601841-cloud.github.io/link-portfolio/play-covers/moyushi-v2.png",
    "externalUrl": "https://keyboard-fishing.vercel.app/",
    "mediaItems": []
  },
  {
    "id": "fanchu",
    "title": "把这些都喂给羊",
    "subtitle": "文字玩具",
    "timeframe": "2026.10 - 2026.12",
    "emoji": "🐑",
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
    "coverImage": "https://1569601841-cloud.github.io/link-portfolio/play-covers/sheep-v2.png",
    "externalUrl": "https://1569601841-cloud.github.io/sheep-garden/",
    "mediaItems": []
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
    "coverImage": "https://1569601841-cloud.github.io/link-portfolio/play-covers/brainbus-v2.png",
    "externalUrl": BRAIN_BUS_DOWNLOAD_URL,
    "mediaItems": []
  },
  {
    "tags": [
      "AIGC原型",
      "SpeculativeDesign",
      "Streamlit"
    ],
    "demoType": "voice_purifier",
    "description": "监听家庭语音、实时“净化”负面语言的思辨装置。",
    "subtitle": "互动装置",
    "timeframe": "2025.09 - 2025.12",
    "mediaItems": [],
    "heroHighlight": "吸入恶意 释放善意",
    "heroTitle": "一台处理语言污染的机器？",
    "coverImage": "",
    "emoji": "🌬️",
    "techStack": [
      "Python",
      "Streamlit",
      "Gemini API",
      "Web Audio"
    ],
    "title": "净话器",
    "id": "voice-purifier"
  },
  {
    "techStack": [],
    "heroTitle": "破罐子怎么摔？",
    "timeframe": "2026.07",
    "links": [
      {
        "id": "link-1786807098377",
        "label": "点击Po一下",
        "image": "https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0424314830.firebasestorage.app/o/projects%2Fshatter-reconstruct%2Flinks%2F1786807210688-HapiGo_2026-08-15_14.19.53.png?alt=media&token=8d329ea7-a6b6-4e75-adc0-8c99ec894839",
        "url": "https://editor.p5js.org/1569601841/full/53K_ht2JE"
      }
    ],
    "coverImage": "https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0424314830.firebasestorage.app/o/projects%2Fshatter-reconstruct%2F1786803603185-HapiGo_2026-08-15_14.19.53.png?alt=media&token=c013d0fd-e502-4a4b-9554-4cc749bbc2c1",
    "description": "随机生成的容器，可能是期待、希望的容器，也可能是焦虑、不安的容器。",
    "mediaItems": [
      {
        "url": "https://i.imgs.ovh/2026/08/15/c6f02c4c55c5ee44350d5294febad160.png",
        "type": "image",
        "id": "media-1786807058474-yjhssr",
        "alt": "破罐子Po摔"
      },
      {
        "type": "image",
        "url": "https://i.imgs.ovh/2026/08/15/8bb2e0dadfd2f3d64f2790cc30b4ec80.png",
        "id": "media-1786807063902-bljkg2",
        "alt": "破罐子Po摔"
      }
    ],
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
    "title": "破罐子Po摔"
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
