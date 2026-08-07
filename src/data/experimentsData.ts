import { ExperimentItem } from '../types';

export const EXPERIMENTS_DATA: ExperimentItem[] = [
  {
    id: 'voice-purifier',
    title: '“净化器”（Voice Purifier）',
    subtitle: 'AI 概念装置与实时语言净化代码原型',
    timeframe: '2025.09 - 2025.12',
    tags: ['AIGC原型', 'SpeculativeDesign', 'Streamlit'],
    emoji: '🎙️',
    techStack: ['Python', 'Streamlit', 'Gemini API', 'Web Audio'],
    description: '一个监听家庭环境语音并实时“净化”负面语言、情绪摩擦的 AI 思辨概念装置与代码原型。当人们情绪失控吐出伤人言语时，净化器会捕捉音轨并实时转译为温暖诗意的回应。',
    demoType: 'voice_purifier',
    interactiveData: {
      samples: [
        {
          raw: '你怎么又把碗堆在洗手池里不洗？！烦死了！',
          purified: '“洗手池里的水碗正在泡沉静浴，它们似乎在等一个温柔的泡泡泡澡时间呢。”',
          mood: '把抱怨转化为诙谐生活的泡泡诗'
        },
        {
          raw: '这种破方案也敢交上来，你脑子里装的都是什么？',
          purified: '“这版方案是一颗未雕琢的陨石，它正迫不及待等待碰撞出更闪耀的创意火花。”',
          mood: '把职场挫败转化为无限潜能的灵感期待'
        },
        {
          raw: '今天好累，感觉自己什么事情都做不好……',
          purified: '“今天的大地吸收了你所有的辛劳，今晚月亮会把所有疲惫揉捏成明天的蓄力糖果。”',
          mood: '把自责焦虑转化为月光般的温暖抱抱'
        }
      ]
    }
  },
  {
    id: 'shatter-reconstruct',
    title: '“破罐子破摔”（创意解构实验）',
    subtitle: '逆向思维与破坏性重构的实物视觉小测试',
    timeframe: '2025.11 - 2026.01',
    tags: ['装置创意', '概念设计', '推翻重构'],
    emoji: '🏺',
    techStack: ['Interactive Canvas', 'SVG Mesh', 'Kintsugi Art'],
    description: '当现实遇到瓶颈，有时“摔碎”才是创意的第一步。基于金缮（Kintsugi）哲学与解构主义，尝试将摔碎的陶罐碎片重新拼接成具备全新功能的植物花器与灯饰，探索“裂痕即是光照进来的地方”。',
    demoType: 'vase_shatter',
    interactiveData: {
      quotes: [
        '“碎片不是毁灭，而是重新组合未来的自由。”',
        '“金缮修补的不只是瓷器，更有面对不完美的坦然。”',
        '“敢于破罐子破摔的人，往往能建起最坚固的新城堡。”'
      ]
    }
  },
  {
    id: 'midnight-island',
    title: '条漫与视觉小品：《零点后的孤岛》',
    subtitle: '记录深夜情绪、日常观察与无厘头思考的轻松漫画图集',
    timeframe: '2024.06 - 至今',
    tags: ['板绘条漫', '日常碎碎念', '插画'],
    emoji: '🎨',
    techStack: ['Procreate', 'iPad Draw', 'Digital Comic'],
    description: '在深夜零点后的城市角落，每个人都是一座独立的小岛。《零点后的孤岛》用简洁利落的线条与幽默无厘头的独白，记录关于打工人咖啡续命、AIGC 编程奇遇、灵感断电等日常瞬间。',
    demoType: 'comic_strip',
    interactiveData: {
      episodes: [
        {
          title: 'EP01: 咖啡因与脑回路的量子缠绕',
          caption: '喝下第一口星巴克的时候，感觉脑子里的螺丝钉终于咔哒一声扣上了。'
        },
        {
          title: 'EP02: 当 Prompt 遇到灵魂画手',
          caption: '我给 AI 描述了一只梦幻飞鸟，结果它给我吐出了一只张嘴吃披萨的烤鹅。'
        },
        {
          title: 'EP03: 蛇年属蛇人的自我修养',
          caption: '作为 2001 属蛇的 Link，我的特殊技能是：吃掉灵感，吐出金句！'
        }
      ]
    }
  },
  {
    id: 'city-lens',
    title: '摄影与灵感捕捉：城市缝隙的光影',
    subtitle: '用镜头捕捉城市空间细节、人际互动与微妙光影',
    timeframe: '2024.03 - 至今',
    tags: ['旅行摄影', '生活观察', '灵感库'],
    emoji: '📷',
    techStack: ['Fujifilm X100V', 'Lightroom', 'Street Photography'],
    description: '良好的服务设计来自于对生活的敏锐观察。通过镜头记录上海安福路、珠海情侣路、兰州黄河边的空间流动与人物细节，积累真实生活图景。',
    demoType: 'photo_gallery',
    interactiveData: {
      photos: [
        { title: '海风与咖啡角', location: '珠海情侣路', tag: '空间体验' },
        { title: '梧桐树下的打工人', location: '上海巨鹿路', tag: '人群观察' },
        { title: '黄河落日下的茶摊', location: '兰州黄河风情线', tag: '烟火气' },
        { title: '深夜代码的微光', location: '北师大未来设计实验室', tag: '极客瞬间' }
      ]
    }
  }
];
