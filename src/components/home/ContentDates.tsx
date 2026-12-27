import type { Lang } from './writingCatalog';

export default function ContentDates({ lang, start, updated, listed = false }: {
  lang: Lang; start: string; updated: string; listed?: boolean;
}) {
  const zh = lang === 'zh';
  const same = start === updated;
  const label = listed
    ? (same ? (zh ? '本站收录及条目更新' : 'Listed and updated here') : (zh ? '本站收录' : 'Listed here'))
    : (same ? (zh ? '发布及更新' : 'Published and updated') : (zh ? '发布' : 'Published'));
  return <span className="writing-dates">
    <span>{label} <time dateTime={start}>{start}</time></span>
    {!same && <span>{listed ? (zh ? '条目更新' : 'Listing updated') : (zh ? '最近更新' : 'Updated')} <time dateTime={updated}>{updated}</time></span>}
  </span>;
}
