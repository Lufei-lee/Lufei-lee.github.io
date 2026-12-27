const zhihuSeries = [
  {
    "id": "mechanics",
    "zh": "分析力学",
    "en": "Analytical Mechanics",
    "parts": [
      {
        "zh": "全文",
        "en": "Read",
        "url": "https://zhuanlan.zhihu.com/p/30058778439",
        "listed": "2026-10-26",
        "updated": "2026-10-26"
      }
    ]
  },
  {
    "id": "thermodynamics",
    "zh": "热力学与统计物理",
    "en": "Thermodynamics and Statistical Physics",
    "parts": [
      {
        "zh": "第一篇",
        "en": "Part 1",
        "url": "https://zhuanlan.zhihu.com/p/1889248183709840602",
        "listed": "2026-10-26",
        "updated": "2026-10-26"
      },
      {
        "zh": "第二篇",
        "en": "Part 2",
        "url": "https://zhuanlan.zhihu.com/p/1896114717921109060",
        "listed": "2026-10-26",
        "updated": "2026-10-26"
      },
      {
        "zh": "第三篇",
        "en": "Part 3",
        "url": "https://zhuanlan.zhihu.com/p/1904584067434915606",
        "listed": "2026-10-26",
        "updated": "2026-10-26"
      },
      {
        "zh": "第四篇",
        "en": "Part 4",
        "url": "https://zhuanlan.zhihu.com/p/1907104145984455043",
        "listed": "2026-10-26",
        "updated": "2026-10-26"
      },
      {
        "zh": "习题及解答",
        "en": "Worked problems",
        "url": "https://zhuanlan.zhihu.com/p/1916452006551352790",
        "listed": "2026-10-26",
        "updated": "2026-10-26"
      }
    ]
  },
  {
    "id": "electrodynamics",
    "zh": "电动力学",
    "en": "Electrodynamics",
    "parts": [
      {
        "zh": "第一篇",
        "en": "Part 1",
        "url": "https://zhuanlan.zhihu.com/p/2098722128728159667",
        "listed": "2026-10-29",
        "updated": "2026-10-29"
      },
      {
        "zh": "第二篇",
        "en": "Part 2",
        "url": "https://zhuanlan.zhihu.com/p/2099170063014277511",
        "listed": "2026-10-29",
        "updated": "2026-10-29"
      }
    ]
  },
  {
    "id": "quantum",
    "zh": "量子力学",
    "en": "Quantum Mechanics",
    "parts": [
      {
        "zh": "第一篇",
        "en": "Part 1",
        "url": "https://zhuanlan.zhihu.com/p/2100730043785918096",
        "listed": "2026-11-20",
        "updated": "2026-11-20"
      },
      {
        "zh": "第二篇",
        "en": "Part 2",
        "url": "https://zhuanlan.zhihu.com/p/2100870818431492450",
        "listed": "2026-11-20",
        "updated": "2026-11-20"
      },
      {
        "zh": "第三篇",
        "en": "Part 3",
        "url": "https://zhuanlan.zhihu.com/p/2101656028895093640",
        "listed": "2026-11-20",
        "updated": "2026-11-20"
      }
    ]
  }
];

export const sortedZhihuSeries = zhihuSeries.map(series => ({
  ...series,
  parts: [...series.parts].sort((a, b) => b.listed.localeCompare(a.listed)),
})).sort((a, b) => b.parts[0].listed.localeCompare(a.parts[0].listed));

export const topics = {
  all: { zh: '全部', en: 'All' },
  cosmos: { zh: '宇宙学', en: 'Cosmology' },
  ml: { zh: '机器学习', en: 'Machine learning' },
  finance: { zh: '量化金融', en: 'Quantitative finance' },
  physics: { zh: '基础物理', en: 'Physics' },
};

export const essays = [
  { topic: 'cosmos', href: '/cosmology/', published: '2026-10-04', updated: '2026-10-28', image: '/topics/wmap-timeline.jpg',
    title: { zh: '宇宙学与大尺度结构', en: 'Cosmology & Large-scale Structure' },
    summary: { zh: '从热大爆炸到宇宙网', en: 'From the Big Bang to the cosmic web' },
    keywords: 'BAO 重子声波振荡 星系 宇宙膨胀 CMB baryon acoustic oscillations expansion' },
  { topic: 'cosmos', href: '/dark-matter-dark-energy/', published: '2026-10-04', updated: '2026-10-28', image: '/topics/dark-matter-dark-energy.webp',
    title: { zh: '暗物质与暗能量', en: 'Dark Matter & Dark Energy' },
    summary: { zh: '引力透镜与宇宙加速膨胀', en: 'Gravitational lensing and cosmic acceleration' },
    keywords: 'PandaX 等效模型 暗能量 锦屏 equivalent models' },
  { topic: 'ml', href: '/machine-learning/', published: '2026-10-04', updated: '2026-10-28', image: '/topics/neural-network.svg',
    title: { zh: '机器学习', en: 'Machine Learning' },
    summary: { zh: '神经网络与科学验证', en: 'Neural networks and scientific validation' },
    keywords: '梯度下降 泛化 科学计算 插值器 gradient descent generalization emulator' },
  { topic: 'finance', href: '/finance/', published: '2026-10-23', updated: '2026-10-28', image: '/topics/efficient-frontier.jpg',
    title: { zh: '金融市场与数字资产', en: 'Financial Markets & Digital Assets' },
    summary: { zh: '风险、收益与市场效率', en: 'Risk, returns and market efficiency' },
    keywords: '资产组合 股票 比特币 加密货币 portfolio stocks bitcoin cryptocurrency' },
] as const;

export type Lang = 'zh' | 'en';
export type Topic = keyof typeof topics;
