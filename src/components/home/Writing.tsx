import { useState } from 'react';
import Image from '@/components/ui/ResponsiveImage';
import { futuresReport as report } from '@/lib/futuresReport';
import Notebook, { notes } from './Notebook';
import ContentDates from './ContentDates';
import { essays, sortedZhihuSeries, topics, type Lang, type Topic } from './writingCatalog';

type Filter = { query: string; topic: Topic };
export const initialFilter: Filter = { query: '', topic: 'all' };
const byDate = [...essays].sort((a,b) => b.published.localeCompare(a.published));
const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s·&、，-]+/g, '');

export default function Writing({ lang, filter, setFilter }: {
  lang: Lang; filter: Filter; setFilter: (next: Filter) => void;
}) {
  const [showDates, setShowDates] = useState(false);
  const zh = lang === 'zh';
  const { query, topic } = filter;
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const searching = words.length > 0 || topic !== 'all';
  function matches(category: Topic, ...fields: string[]) {
    if (topic !== 'all' && category !== topic) return false;
    const text = normalize([...fields, topics[category].zh, topics[category].en].join(' '));
    return words.every(word => text.includes(word));
  }

  const hasReport = matches('finance', report.title.zh, report.title.en, report.subtitle.zh, report.subtitle.en,
    '研究报告 PDF 手续费 风险管理 research report futures momentum');
  const articles = byDate.filter(item => matches(item.topic, item.title.zh, item.title.en, item.summary.zh, item.summary.en, item.keywords, '科普长文 science essays'));
  const posts = notes.filter(post => matches('all', post.title, post.body, '随笔 notebook'));
  const series = sortedZhihuSeries.map(group => ({
    ...group,
    parts: group.parts.filter(part => matches('physics', group.zh, group.en, part.zh, part.en, '知乎专栏文章 Zhihu column')),
  })).filter(group => group.parts.length);
  const originals = Number(hasReport) + articles.length + posts.length;
  const count = series.reduce((sum, group) => sum + group.parts.length, originals);
  const searchLabel = zh ? '搜索标题、主题或关键词' : 'Search titles, topics or keywords';

  return <section id="articles">
    <div className="home-row home-rule">
      <h2 className="section-title">{zh ? '文章' : 'Articles'}</h2>
      <label className="writing-switch">
        <input type="checkbox" checked={showDates} onChange={e => setShowDates(e.target.checked)} />
        {zh ? '显示日期' : 'Show dates'}
      </label>
    </div>
    <div className="writing-tools" role="search" aria-label={zh ? '搜索文章' : 'Search articles'}>
      <input type="search" value={query} aria-label={searchLabel} placeholder={searchLabel}
        onChange={e => setFilter({ query: e.target.value, topic })} />
      <div className="writing-filters" role="group" aria-label={zh ? '主题' : 'Topic'}>
        {(Object.keys(topics) as Topic[]).map(key => (
          <button key={key} type="button" aria-pressed={key === topic} onClick={() => setFilter({ query, topic: key })}>
            {topics[key][lang]}
          </button>
        ))}
      </div>
    </div>
    <div className="writing-feedback" role="status">
      {searching && (count ? (zh ? '找到 ' + count + ' 篇文章' : count + (count === 1 ? ' result' : ' results'))
        : (zh ? '没有找到匹配的文章，换个关键词试试。' : 'No results. Try another keyword.'))}
      {searching && <button onClick={() => setFilter(initialFilter)}>{zh ? '清除筛选' : 'Reset filters'}</button>}
    </div>
    {originals > 0 && <section className="writing-group">
      <h3>{zh ? '本站创作' : 'Original writing'}</h3>
      {hasReport && <a className="writing-report" href={report.path}>
        <div>
          <span className="home-label">{zh ? '研究报告 · PDF · 15 页' : 'Research report · Chinese PDF · 15 pages'}</span>
          <h4>{report.title[lang]}</h4><p>{report.subtitle[lang]}</p>
          {showDates && <ContentDates lang={lang} start={report.published} updated={report.updated} />}
          <span className="home-link">{zh ? '在线阅读' : 'Read online'} →</span>
        </div>
        <Image src="/reports/futures-cover.webp" alt="" width={340} height={480} />
      </a>}
      {articles.length > 0 && <>
        <h4>{zh ? '科普长文' : 'Science essays'}</h4>
        <ul className="writing-grid">
          {articles.map(item => <li key={item.href}><a href={item.href}>
            <Image alt="" src={item.image} width={140} height={110} sizes="94px"
              className={item.href === '/dark-matter-dark-energy/' ? 'wide-art' : undefined} />
            <div><strong>{item.title[lang]}</strong><small>{item.summary[lang]}</small>
              {showDates && <ContentDates lang={lang} start={item.published} updated={item.updated} />}
            </div>
          </a></li>)}
        </ul>
      </>}
      {posts.length > 0 && <Notebook lang={lang} posts={posts} showDates={showDates} />}
    </section>}
    {series.length > 0 && <section className="writing-group">
      <h3 className="home-rule">{zh ? '知乎专栏文章' : 'Zhihu column'}</h3>
      {series.map(group => {
        const first = group.parts[0];
        const shared = group.parts.every(p => p.listed === first.listed && p.updated === first.updated);
        return <section className="writing-series" key={group.id} id={'series-' + group.id}>
          <h4>{group[lang]}</h4>
          <ul>{group.parts.map(part => <li key={part.url}>
            <a href={part.url} target="_blank" rel="noopener noreferrer" aria-label={group[lang] + ' · ' + part[lang]}>
              {part[lang]} <span aria-hidden="true">↗</span>
            </a>
            {showDates && !shared && <ContentDates lang={lang} start={part.listed} updated={part.updated} listed />}
          </li>)}</ul>
          {showDates && shared && <ContentDates lang={lang} start={first.listed} updated={first.updated} listed />}
        </section>;
      })}
    </section>}
    <a className="writing-desk" href={'https://lufei-author.gkp4hw42yr.workers.dev/' + (zh ? '' : '?lang=en')}>
      {zh ? '作者写作台' : 'Author desk'} ↗
    </a>
  </section>;
}
