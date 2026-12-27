'use client';

import { useState } from 'react';
import { futuresReport as report } from '@/lib/futuresReport';
import Writing, { initialFilter } from './Writing';
import './home.css';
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

const darkResearch = '/dark-matter-dark-energy/#my-dark-energy-research';
const baoResearch = '/cosmology/#bao-research-title';

// Only editorial milestones belong here. Keep the newest three visible by default.
const news = [
  { month: report.published.slice(0, 7), href: report.path,
    zh: '发布研究报告《中国期货跨资产时间序列动量》', en: 'New report: Time-Series Momentum Across Chinese Futures Markets' },
  { month: '2026-11', href: '#series-quantum',
    zh: '本站收录《量子力学》系列三篇文章', en: 'Added three quantum mechanics articles from Zhihu' },
  { month: '2026-10', href: darkResearch,
    zh: '在《暗物质与暗能量》中补充我的研究介绍', en: 'Added my research to the essay on dark matter and dark energy' },
  { month: '2026-10', href: '#series-electrodynamics',
    zh: '本站收录《电动力学》系列两篇文章', en: 'Added two electrodynamics articles from Zhihu' },
];

const projects = [
  {
    href: darkResearch,
    label: { zh: '宇宙学　/　机器学习', en: 'Cosmology · Machine learning' },
    title: { zh: '让更多暗能量模型算得更快', en: 'Faster predictions for a wider range of dark energy models' },
    body: {
      zh: '已有的宇宙学插值器只能处理一部分暗能量模型。我尝试用机器学习加快等效参数的求解，让更多模型也能用上这些插值器。',
      en: 'Cosmological emulators cover a limited range of dark energy models. I use machine learning to find equivalent parameters faster, extending the reach of existing emulators.',
    },
    link: { zh: '阅读研究介绍', en: 'Read about the research' },
    image: '/topics/dark-energy-equivalent-models.png',
  },
  {
    href: baoResearch,
    label: { zh: '本科生研究计划　/　2024–2025', en: 'Undergraduate research · 2024–2025' },
    title: { zh: '能找到单个 BAO 外壳吗？', en: 'Can we identify an individual BAO shell?' },
    body: {
      zh: '我参与了重子声波振荡（BAO）的局部搜寻，比较两组模拟数据，检验单个天体周围的壳状结构能否被稳定识别。',
      en: 'I compared two sets of simulations to test whether we could reliably detect a shell from baryon acoustic oscillations (BAO) around a single object.',
    },
    link: { zh: '查看研究经历', en: 'Explore the project' },
  },
  {
    href: report.path,
    label: { zh: '量化金融　/　研究报告', en: 'Quantitative finance · Research report' },
    title: report.title,
    body: {
      zh: '扣除交易成本后，跟随价格趋势能否改善跨资产配置？我用九个期货品种，对比了不同的动量信号、风险目标和调仓方式。',
      en: 'Can trend following improve asset allocation after trading costs? I compared momentum signals, risk targets and rebalancing rules across nine Chinese futures markets.',
    },
    link: { zh: '在线阅读 · 15 页', en: 'Read in Chinese · 15 pages' },
  },
];

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const locale = useLocaleStore(state => state.locale);
  const [allNews, setAllNews] = useState(false);
  const [filter, setFilter] = useState(initialFilter);
  const data = dataByLocale[locale] || dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const lang = locale === 'zh' ? 'zh' : 'en';
  const zh = lang === 'zh';
  if (!data) return null;

  return (
    <div className="academic-frame home-frame">
      <div className="home-layout">
        <Profile author={data.author} social={data.social} features={data.features} researchInterests={data.researchInterests} />
        <div className="home-main">
          <section id="about">
            <h1 className="section-title">{zh ? '关于我' : 'About me'}</h1>
            <p className="home-intro">{zh ? <>你好，我是 <strong>Lufei</strong>，上海交通大学本科生，研究方向是宇宙学。我关心宇宙中的大尺度结构如何形成，也在探索如何用机器学习加快暗能量模型的计算。最近，我还在研究期货市场中的趋势与风险。</>
              : <>Hi, I’m <strong>Lufei</strong>, an undergraduate at Shanghai Jiao Tong University studying cosmology. I’m interested in how large-scale structure forms in the Universe and how machine learning can speed up calculations for dark energy models. I also study trends and risk in futures markets.</>}</p>
            <div className="home-news">
              <div className="home-row">
                <h2>{zh ? '近期动态' : 'Recent updates'}</h2>
                {news.length > 3 && <button aria-expanded={allNews} aria-controls="news-list" onClick={() => setAllNews(!allNews)}>
                  {allNews ? (zh ? '收起动态' : 'Show less') : (zh ? '查看全部动态' : 'All updates')} {allNews ? '−' : '+'}
                </button>}
              </div>
              <ul id="news-list">
                {news.slice(0, allNews ? news.length : 3).map(item => (
                  <li key={item.href}>
                    <a href={item.href} onClick={() => { if (item.href.startsWith('#series-')) setFilter(initialFilter); }}>
                      <time dateTime={item.month}>{item.month.replace('-', '.')}</time>
                      <span>{item[lang]}</span><span aria-hidden="true">→</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="research">
            <h2 className="section-title home-rule">{zh ? '个人研究' : 'Research projects'}</h2>
            {projects.map(project => (
              <a className="home-project" key={project.href} href={project.href}>
                <div>
                  <span className="home-label">{project.label[lang]}</span>
                  <h3>{project.title[lang]}</h3>
                  <p>{project.body[lang]}</p>
                  {project.image && <span className="home-link">{project.link[lang]} →</span>}
                </div>
                {project.image
                  ? <Image src={project.image} width={1132} height={934} sizes="206px" alt={zh ? '暗能量模型参数空间' : 'Dark energy parameter space'} />
                  : <span className="home-link">{project.link[lang]} →</span>}
              </a>
            ))}
          </section>

          <section id="cv">
            <h2 className="section-title home-rule">{zh ? '教育经历' : 'Education'}</h2>
            <ol className="home-education">
              {['2022–2027', '2027–'].map((dates, i) => (
                <li key={dates}>
                  <span>{dates}</span><strong>{data.author.institution}</strong>
                  <span>{i === 0 ? (zh ? '本科生' : 'Undergraduate student') : (zh ? '博士生 · 即将开始' : 'PhD student · Upcoming')}</span>
                </li>
              ))}
            </ol>
          </section>

          <Writing lang={lang} filter={filter} setFilter={setFilter} />
          <Guestbook />
          <FriendLinks />
        </div>
      </div>
    </div>
  );
}
