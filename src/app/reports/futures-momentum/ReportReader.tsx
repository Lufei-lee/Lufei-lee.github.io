'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Columns3, Copy, Check, List, Maximize, Minimize, Minus, Plus, Rows3, X } from 'lucide-react';
import Link from 'next/link';
import Image from '@/components/ui/ResponsiveImage';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { futuresReport as report } from '@/lib/futuresReport';
import './reader.css';

const pages = Array.from({ length: 15 }, (_, index) => index + 1);
const chapters = [
  [1, '摘要与主要结论', 'Overview and findings'],
  [2, '研究背景与数据来源', 'Background and data'],
  [3, '策略构建与风险管理', 'Strategy and risk management'],
  [5, '实验设计与评价指标', 'Design and metrics'],
  [6, '基础实验结果', 'Baseline results'],
  [8, '策略优化与机制分析', 'Strategy improvements'],
  [11, '样本外检验与收益来源', 'Out-of-sample tests'],
  [14, '进一步探索与研究结论', 'Further tests and conclusions'],
  [15, '结论与参考文献', 'Conclusions and references'],
] as const;
const storageKey = 'reading:' + report.path;
const source = (n: number, kind = 'page') => report.path + kind + '-' + String(n).padStart(2, '0') + '.webp';
function linkedPage() {
  return pages.find(n => location.hash === '#page=' + n);
}

export default function ReportReader() {
  const lang = useLocaleStore(state => state.locale) === 'zh' ? 'zh' : 'en';
  const t = (zh: string, en: string) => lang === 'zh' ? zh : en;
  const [page, setPage] = useState(1);
  const [continuous, setContinuous] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [full, setFull] = useState(false);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const reader = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pending = useRef<number | null>(null);
  const previousZoom = useRef(100);
  const lastWidth = useRef(0);
  const [ready, setReady] = useState(false);

  const jump = useCallback((n: number) => {
    if (!pages.includes(n)) return;
    pending.current = n;
    setMenu(false);
    setPage(n);
    // Jump immediately when the destination page is already mounted.
    const view = viewport.current;
    const target = view?.querySelector<HTMLElement>('[data-page="' + n + '"]');
    if (target && view) {
      view.scrollTo({ top: target.offsetTop, left: 0, behavior: 'instant' });
      pending.current = null;
    }
  }, []);

  useEffect(() => {
    const restore = () => {
      let n = linkedPage();
      try { n ??= Number(localStorage.getItem(storageKey)); } catch { /* Storage is optional. */ }
      jump(n && pages.includes(n) ? n : 1);
      setReady(true);
    };
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [jump]);

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    const target = view.querySelector<HTMLElement>('[data-page="' + pending.current + '"]');
    if (target) {
      view.scrollTo({ top: target.offsetTop, left: 0, behavior: 'instant' });
      pending.current = null;
    } else if (previousZoom.current !== zoom) {
      const ratio = zoom / previousZoom.current;
      view.scrollTop = (view.scrollTop + view.clientHeight / 2) * ratio - view.clientHeight / 2;
      view.scrollLeft = (view.scrollLeft + view.clientWidth / 2) * ratio - view.clientWidth / 2;
    }
    previousZoom.current = zoom;
  }, [page, continuous, zoom, full]);

  // Re-anchor after the page images change width on rotation or entering full screen.
  // Ignore intermediate scroll events from the browser's own scroll anchoring.
  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view || !continuous) return;
    const align = () => {
      if (lastWidth.current === view.clientWidth) return;
      lastWidth.current = view.clientWidth;
      const target = view.querySelector<HTMLElement>('[data-page="' + page + '"]');
      if (target) view.scrollTop = target.offsetTop;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(view);
    return () => observer.disconnect();
  }, [continuous, page]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, String(page)); } catch { /* Private browsing. */ }
    if (page !== 1 || linkedPage()) history.replaceState(history.state, '', '#page=' + page);
    if (!continuous) {
      for (const n of [page - 1, page + 1]) {
        if (pages.includes(n)) {
          const preload = new window.Image();
          preload.fetchPriority = 'low';
          preload.src = source(n);
        }
      }
    }
  }, [ready, page, continuous]);

  useEffect(() => {
    const exit = () => { if (!document.fullscreenElement) setFull(false); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (menu) { setMenu(false); menuButton.current?.focus(); }
      else setFull(false);
    };
    document.addEventListener('fullscreenchange', exit);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('fullscreenchange', exit);
      document.removeEventListener('keydown', escape);
    };
  }, [menu]);

  function toggleFull() {
    setFull(!full);
    if (document.fullscreenElement === reader.current) void document.exitFullscreen();
    else if (!full) void reader.current?.requestFullscreen?.().catch(() => { /* CSS fills the screen on iOS. */ });
  }

  function trackPage() {
    const view = viewport.current;
    if (!view || !continuous || pending.current !== null || view.clientWidth !== lastWidth.current) return;
    if (view.scrollTop + view.clientHeight >= view.scrollHeight - 1) {
      setPage(pages.length);
      return;
    }
    const line = view.scrollTop + view.clientHeight * 0.35;
    const current = Array.from(view.querySelectorAll<HTMLElement>('[data-page]')).findLast(el => el.offsetTop <= line);
    if (current) setPage(Number(current.dataset.page));
  }

  async function copyPage() {
    const url = location.origin + location.pathname + '#page=' + page;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { window.prompt(t('复制本页链接', 'Copy page link'), url); }
  }

  const label = t('页码', 'Page');
  const toggle = continuous ? t('切换为单页', 'Single page') : t('连续滚动', 'Continuous scroll');
  const expand = full ? t('退出全屏', 'Exit full screen') : t('全屏阅读', 'Full screen');
  const copy = copied ? t('已复制', 'Copied') : t('复制本页链接', 'Copy page link');
  return (
    <article className="academic-frame report-article">
      <Link className="text-sm underline" href="/#articles">{t('← 返回文章', '← Back to articles')}</Link>
      <h1>{report.title[lang]}</h1>
      <p>{report.subtitle[lang]}</p>
      <div className="report-meta">
        <span>{t('本站发布', 'Published')} <time>{report.published}</time></span>
        <span>{t('最近更新', 'Updated')} <time>{report.updated}</time></span>
      </div>
      <details className="report-summary">
        <summary>{t('研究摘要', 'Research summary · report in Chinese')}</summary>
        <p>{t('这项研究考察了一个问题：扣除交易成本后，跟随价格趋势能否改善中国期货的跨资产配置？报告使用股指、国债及商品期货共九个品种，比较了不同回看期、持有期、权重和风险目标，并用 467 个交易日的数据对 114 组策略与对照配置进行样本外检验。', 'Can trend following improve allocation across Chinese futures after trading costs? The study covers nine equity index, government bond and commodity futures. It compares lookback periods, holding periods, weights and risk targets, testing 114 configurations over 467 out-of-sample trading days.')}</p>
        <p>{t('融合 21 日和 63 日动量信号提高了样本内收益，也减少了换手，但主要候选策略的收益优势没有延续到样本外。结合快慢两种波动率估计，则在样本内外都降低了两种代表性策略的波动率和最大回撤。', 'Combining 21- and 63-day momentum improved in-sample returns and reduced turnover. The leading strategies lost their return advantage out of sample. Combining fast and slow volatility estimates reduced volatility and maximum drawdown for two representative strategies in both periods.')}</p>
      </details>
      <div ref={reader} className={'report-reader' + (full ? ' is-full' : '')}>
        <nav className="reader-controls" aria-label={t('阅读工具', 'Reading controls')}>
          <div>
            <button ref={menuButton} aria-expanded={menu} aria-controls="page-index" onClick={() => setMenu(!menu)}>
              {menu ? <X/> : <List/>}{t('目录', 'Index')}
            </button>
            <button aria-label={t('上一页','Previous page')} disabled={page === 1} onClick={() => jump(page - 1)}><ChevronLeft/></button>
            <select aria-label={label} value={page} onChange={e => jump(Number(e.target.value))}>
              {pages.map(n => <option key={n} value={n}>{n} / {pages.length}</option>)}
            </select>
            <button aria-label={t('下一页','Next page')} disabled={page === pages.length} onClick={() => jump(page + 1)}><ChevronRight/></button>
            <button title={toggle} aria-label={toggle} onClick={() => { pending.current = page; setContinuous(!continuous); }}>
              {continuous ? <Columns3/> : <Rows3/>}<span>{toggle}</span>
            </button>
          </div>
          <div>
            <button aria-label={t('缩小','Zoom out')} disabled={zoom === 75} onClick={() => setZoom(zoom - 25)}><Minus/></button>
            <button className="zoom-level" title={t('适应宽度','Fit width')} aria-label={t('适应宽度','Fit width')} onClick={() => setZoom(100)}>{zoom}%</button>
            <button aria-label={t('放大','Zoom in')} disabled={zoom === 400} onClick={() => setZoom(zoom + 25)}><Plus/></button>
            <button title={copy} aria-label={copy} onClick={copyPage}>{copied ? <Check/> : <Copy/>}</button>
            <button title={expand} aria-label={expand} onClick={toggleFull}>{full ? <Minimize/> : <Maximize/>}</button>
          </div>
        </nav>
        <div className="reader-stage">
          <div className="reader-index" id="page-index" hidden={!menu}>
            {menu && <>
              {chapters.map(([n, zh, en]) => <button key={n} onClick={() => { jump(n); menuButton.current?.focus(); }}>
                {t(zh,en)}<span>{n}</span>
              </button>)}
              <div className="reader-thumbs">
                {pages.map(n => <button key={n} aria-current={n === page ? 'page' : undefined} onClick={() => { jump(n); menuButton.current?.focus(); }}>
                  <Image src={source(n,'thumb')} width={152} height={215} alt=""/>{n}
                </button>)}
              </div>
            </>}
          </div>
          <div className="reader-viewport" ref={viewport} tabIndex={0} role="region" aria-label={report.title[lang]} onScroll={trackPage}>
            <div className="reader-pages" style={{width: zoom + '%'}}>
              {(continuous ? pages : [page]).map(n =>
                <Image key={n} data-page={n} priority={n === page} src={source(n)} width={1415} height={2000}
                  alt={report.title[lang] + ' · ' + label + ' ' + n} />)}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
