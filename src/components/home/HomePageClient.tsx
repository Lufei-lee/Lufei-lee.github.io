'use client';

import { useState } from 'react';
import { futuresReport as report } from '@/lib/futuresReport';
import Notebook from '@/components/home/Notebook';
import Profile from '@/components/home/Profile';
import Guestbook from '@/components/home/Guestbook';
import FriendLinks from '@/components/home/FriendLinks';
import Image from '@/components/ui/ResponsiveImage';
import type { SiteConfig } from '@/lib/config';
import type { Publication } from '@/types/publication';
import type { CardPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  items?: Array<{ date: string; content: string }>;
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

const zhihuSeries = [
  {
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

const sortedZhihuSeries = zhihuSeries.map(series => ({
  ...series,
  parts: [...series.parts].sort((a, b) => b.listed.localeCompare(a.listed)),
})).sort((a, b) => b.parts[0].listed.localeCompare(a.parts[0].listed));

const copy = {
  zh: {
    about: '关于',
    intro: [
      '你好，我是 Lufei。我的兴趣涵盖宇宙学与大尺度结构、暗物质与暗能量、机器学习，以及金融市场与数字资产。我喜欢用模型、数据和可检验的证据理解复杂系统。',
      '这个主页用于整理我的研究兴趣、学术经历与公开笔记。随着内容完善，我会在这里补充论文、报告和其他可以公开的材料。',
    ],
    interests: '研究与探索',
    interestLead: '从宇宙的大尺度结构、暗物质与暗能量，到机器学习与金融市场、数字资产——在不同尺度的复杂系统中，从数据中发现结构，以模型理解规律。',
    areas: [
      { title: '宇宙学与大尺度结构', description: '从热大爆炸、宇宙膨胀到引力塑造的宇宙网。', href: '/cosmology/', published: '2026-10-04', image: '/topics/wmap-timeline.jpg' },
      { title: '暗物质与暗能量', description: '理解不可见质量、结构形成与宇宙加速膨胀。', href: '/dark-matter-dark-energy/', published: '2026-10-04', image: '/topics/dark-matter-dark-energy.webp' },
      { title: '机器学习', description: '理解神经网络、梯度优化、泛化与科学验证。', href: '/machine-learning/', published: '2026-10-04', image: '/topics/neural-network.svg' },
      { title: '金融市场与数字资产', description: '探索股票、组合风险、市场效率与加密网络。', href: '/finance/', published: '2026-10-23', image: '/topics/efficient-frontier.jpg' },
    ],
    profile: '教育经历',
    education: [['2022–2027', '上海交通大学', '本科生'], ['2027–', '上海交通大学', '博士生 · 即将开始']],
  },
  en: {
    about: 'About',
    intro: [
      'Hello, I am Lufei. My interests span cosmology and large-scale structure, dark matter and dark energy, machine learning, and financial markets and digital assets. I enjoy understanding complex systems through models, data, and testable evidence.',
      'This website collects my research interests, academic background, and public notes. Papers, talks, and other materials will be added as they are ready to share.',
    ],
    interests: 'Research & Exploration',
    interestLead: 'From large-scale cosmic structure, dark matter and dark energy to machine learning, financial markets and digital assets—finding structure in data and understanding patterns through models across complex systems at different scales.',
    areas: [
      { title: 'Cosmology & Large-scale Structure', description: 'From the hot Big Bang and expansion to the gravitational cosmic web.', href: '/cosmology/', published: '2026-10-04', image: '/topics/wmap-timeline.jpg' },
      { title: 'Dark Matter & Dark Energy', description: 'Invisible mass, structure formation, and the accelerated expansion of the Universe.', href: '/dark-matter-dark-energy/', published: '2026-10-04', image: '/topics/dark-matter-dark-energy.webp' },
      { title: 'Machine Learning', description: 'Neural networks, gradient optimization, generalization, and scientific validation.', href: '/machine-learning/', published: '2026-10-04', image: '/topics/neural-network.svg' },
      { title: 'Financial Markets & Digital Assets', description: 'Stocks, portfolio risk, market efficiency, and crypto networks.', href: '/finance/', published: '2026-10-23', image: '/topics/efficient-frontier.jpg' },
    ],
    profile: 'Education',
    education: [['2022–2027', 'Shanghai Jiao Tong University', 'Undergraduate student'], ['2027–', 'Shanghai Jiao Tong University', 'PhD student · Upcoming']],
  },
};

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const [showDates, setShowDates] = useState(false);
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;
  const text = locale === 'zh' ? copy.zh : copy.en;

  const lang = locale === 'zh' ? 'zh' : 'en';
  const zh = lang === 'zh';

  if (!data) return null;

  return (
    <div className="academic-frame">
      <div className="grid gap-12 px-6 py-10 md:px-10 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:py-14">
        <Profile author={data.author} social={data.social} features={data.features} researchInterests={data.researchInterests} />

        <div className="min-w-0 space-y-12">
          <section id="about" className="scroll-mt-28">
            <h1 className="section-title">{text.about}</h1>
            <div className="mt-6 space-y-5 text-[1.05rem] leading-8 text-slate-600 dark:text-slate-300">
              {text.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>

          <section id="research" className="scroll-mt-28">
            <div className="mb-6">
              <h2 className="section-title">{text.interests}</h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">{text.interestLead}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {text.areas.map((area, index) => (
                <a key={area.title} href={area.href} className="research-card group">
                  <div className="research-card-media"><Image src={area.image} alt="" width={800} height={450} sizes="(max-width: 640px) 100vw, 430px" className={area.href === '/dark-matter-dark-energy/' ? 'research-card-image-cover' : undefined} /></div>
                  <span className="orbit-index">0{index + 1}</span>
                  <div className="research-card-body">
                    <h3>{area.title}</h3>
                    <p>{area.description}</p>
                    <span className="research-card-link">{locale === 'zh' ? '阅读长文 · 图解 / 公式 / 经典文献 →' : 'Read the essay · diagrams / equations / classics →'}</span>
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section id="cv" className="scroll-mt-28">
            <h2 className="section-title">{text.profile}</h2>
            <ol className="mt-6 space-y-6 border-l border-slate-300 pl-6 dark:border-slate-600" aria-label={locale === 'zh' ? '教育经历' : 'Education'}>
              {text.education.map(([years, institution, role]) => <li key={years}>
                <p className="text-sm font-medium text-amber-700 dark:text-amber-300">{years}</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{institution}</h3>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{role}</p>
              </li>)}
            </ol>
          </section>

          <section id="articles" className="scroll-mt-28">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2 className="section-title">{zh ? '文章' : 'Articles'}</h2>
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={showDates} onChange={event => setShowDates(event.target.checked)} className="size-4 accent-amber-700" />
                {zh ? '显示日期' : 'Show dates'}
              </label>
            </div>
            <div className="mt-7 flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-serif text-2xl font-semibold sm:text-3xl">{zh ? '本站创作' : 'Original writing'}</h3>
              <a href={zh ? 'https://lufei-author.gkp4hw42yr.workers.dev/' : 'https://lufei-author.gkp4hw42yr.workers.dev/?lang=en'} className="text-sm underline">{zh ? '作者写作台' : 'Author desk'}</a>
            </div>
            <article className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-amber-700/25 border-l-4 border-l-amber-600 bg-amber-50/40 p-4 sm:px-6 dark:bg-slate-800/50">
              <div>
                <p className="text-sm text-amber-800 dark:text-amber-300">{zh ? '研究报告 · PDF · 15 页' : 'Research report · Chinese PDF · 15 pages'}</p>
                <h4 className="mt-2 font-serif text-xl font-semibold sm:text-2xl"><a href={report.path}>{report.title[lang]}</a></h4>
                <p className="mt-2">{report.subtitle[lang]}</p>
                {showDates && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{zh ? '本站发布' : 'Published here'} <time>{report.published}</time> · {zh ? '最近更新' : 'Updated'} <time>{report.updated}</time></p>}
                <div className="mt-3 flex flex-wrap gap-5 text-sm font-semibold text-amber-800 dark:text-amber-300">
                  <a className="underline" href={report.path}>{zh ? '在线阅读' : 'Read online'} →</a>
                </div>
              </div>
              <Image src="/reports/futures-cover.webp" alt="" width={340} height={480} className="hidden w-20 shrink-0 rounded-sm shadow-md sm:block" />
            </article>
            <h4 className="mt-6 mb-2 font-serif text-xl font-semibold">{zh ? '科普长文' : 'Science essays'}</h4>
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {[...text.areas].sort((a, b) => b.published.localeCompare(a.published)).map(area => (
                <li key={area.href} className="border-t border-slate-200 dark:border-slate-700">
                  <a className="flex min-h-11 items-center justify-between gap-3 py-2 font-medium hover:underline" href={area.href}>{area.title}<span aria-hidden="true" className="text-amber-700 dark:text-amber-300">→</span></a>
                  {showDates && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{zh ? '文章 · 本站发布' : 'Essay · Published here'} <time>{area.published}</time> · {zh ? '最近更新' : 'Updated'} <time>2026-10-28</time></p>}
                </li>
              ))}
            </ul>
            <Notebook zh={zh} showDates={showDates} />

            <h3 className="mt-9 font-serif text-2xl font-semibold sm:text-3xl">{zh ? '知乎专栏文章' : 'Zhihu column'}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{zh ? '按本站收录日期由新到旧排列，同日收录的文章按篇序阅读。' : 'Newest listings first. Parts listed on the same day follow their reading order.'}</p>
            <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-700 dark:border-slate-700">
              {sortedZhihuSeries.map(series => (
                <li key={series.en} className="grid items-baseline gap-x-4 gap-y-1 py-3 md:grid-cols-[minmax(8rem,1fr)_minmax(0,2fr)]">
                  <h4 className="font-serif text-xl font-semibold">{series[lang]}</h4>
                  <ul className="flex flex-wrap gap-x-2 gap-y-1">
                    {series.parts.map(part => (
                      <li key={part.url}>
                        <a href={part.url} target="_blank" rel="noopener noreferrer"
                          aria-label={series[lang] + ' · ' + part[lang]}
                          className="inline-flex min-h-10 items-center gap-1 rounded-md px-2 text-sm font-medium text-amber-800 underline decoration-amber-600/40 underline-offset-4 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-slate-800">
                          {part[lang]} <span aria-hidden="true">↗</span>
                        </a>
                        {showDates && <p className="mb-2 px-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                          {zh ? '本站收录' : 'Listed here'} <time>{part.listed}</time><br />
                          {zh ? '条目更新' : 'Listing updated'} <time>{part.updated}</time>
                        </p>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>

          <Guestbook />
          <FriendLinks />
        </div>
      </div>
    </div>
  );
}
