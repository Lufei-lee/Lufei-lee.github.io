'use client';

import { useState } from 'react';
import Image from '@/components/ui/ResponsiveImage';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { futuresReport as report } from '@/lib/futuresReport';

const pages = Array.from({ length: 15 }, (_, index) => index + 1);

export default function ReportReader() {
  const [page, setPage] = useState(1);
  const lang = useLocaleStore(state => state.locale) === 'zh' ? 'zh' : 'en';
  const zh = lang === 'zh';
  const pageLabel = zh ? '页码' : 'Page';
  return (
    <article className="academic-frame mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <a className="text-sm underline" href="/#articles">{zh ? '← 返回文章' : '← Back to articles'}</a>
      <h1 className="section-title mt-5">{report.title[lang]}</h1>
      <p className="mt-2">{report.subtitle[lang]}</p>
      <p className="mt-3 text-sm">{zh ? '本站发布' : 'Published here'} <time>{report.published}</time> · {zh ? '最近更新' : 'Updated'} <time>{report.updated}</time></p>
      <nav aria-label={pageLabel} className="sticky top-20 z-10 my-4 flex items-center justify-center gap-4 rounded-md border bg-white p-3 shadow-sm dark:bg-slate-900">
        <button disabled={page === 1} className="disabled:opacity-40" onClick={() => setPage(page - 1)}>{zh ? '上一页' : 'Previous'}</button>
        <select className="bg-transparent" aria-label={pageLabel} value={page} onChange={event => setPage(Number(event.target.value))}>
          {pages.map(n => <option key={n} value={n}>{n} / {pages.length}</option>)}
        </select>
        <button disabled={page === pages.length} className="disabled:opacity-40" onClick={() => setPage(page + 1)}>{zh ? '下一页' : 'Next'}</button>
      </nav>
      <Image key={page} priority src={'/reports/futures-momentum/page-' + String(page).padStart(2, '0') + '.webp'} width={1414} height={2000} className="mx-auto block h-auto w-full border" alt={report.title[lang] + ' · ' + pageLabel + ' ' + page} />
    </article>
  );
}
