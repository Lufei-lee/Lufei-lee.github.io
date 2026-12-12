'use client';

import { useLocaleStore } from '@/lib/stores/localeStore';
import { futuresReport as report } from '@/lib/futuresReport';

export default function ReportReader() {
  const lang = useLocaleStore(state => state.locale) === 'zh' ? 'zh' : 'en';
  const zh = lang === 'zh';
  return (
    <article className="academic-frame mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <a className="text-sm underline" href="/#articles">{zh ? '← 返回文章' : '← Back to articles'}</a>
      <h1 className="section-title mt-5">{report.title[lang]}</h1>
      <p className="mt-2">{report.subtitle[lang]}</p>
      <p className="mt-3 text-sm">{zh ? '本站发布' : 'Published here'} <time>{report.published}</time> · {zh ? '最近更新' : 'Updated'} <time>{report.updated}</time></p>
      <div className="my-4 flex flex-wrap gap-5 text-sm font-semibold underline">
        <a href={report.file}>{zh ? '全屏打开 PDF' : 'Open PDF directly'}</a>
        <a href={report.file} download>{zh ? '下载原版 PDF' : 'Download PDF'}</a>
      </div>
      <iframe title={report.title[lang]} src={report.file} className="block h-[78vh] w-full rounded-lg border border-slate-300" />
    </article>
  );
}
