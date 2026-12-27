import { useEffect } from 'react';
import entries from '../../../public/writing/entries.json';
import ContentDates from './ContentDates';
import type { Lang } from './writingCatalog';

interface Entry {
  id: string;
  title: string;
  body: string;
  published: string;
  updated: string;
}

export const notes = [...(entries as Entry[])].sort((a,b) => b.published.localeCompare(a.published));

export default function Notebook({ lang, showDates, posts }: { lang: Lang; showDates: boolean; posts: Entry[] }) {
  useEffect(() => {
    function openNote() {
      if (!location.hash.startsWith('#note-')) return;
      const note = document.getElementById(location.hash.slice(1));
      if (note instanceof HTMLDetailsElement) {
        note.open = true;
        note.scrollIntoView();
      }
    }
    openNote();
    window.addEventListener('hashchange', openNote);
    return () => window.removeEventListener('hashchange', openNote);
  }, []);
  return <section className="writing-notes">
    <h4>{lang === 'zh' ? '随笔' : 'Notebook'}</h4>
    {posts.map(post => (
      <details key={post.id} id={'note-' + post.id} className="border-t border-neutral-200">
        <summary className="min-h-11 cursor-pointer py-2.5">
          <span className="text-base font-medium">{post.title}</span>
          {showDates && <ContentDates lang={lang} start={post.published} updated={post.updated} />}
        </summary>
        <div className="whitespace-pre-wrap break-words leading-8">{post.body}</div>
        <a className="home-link mb-4" href={'#note-' + post.id}>{lang === 'zh' ? '随笔链接' : 'Link to this note'} ↗</a>
      </details>
    ))}
  </section>;
}
