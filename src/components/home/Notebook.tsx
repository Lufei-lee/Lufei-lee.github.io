import entries from '../../../public/writing/entries.json';

interface Entry {
  id: string;
  title: string;
  body: string;
  published: string;
  updated: string;
}

export default function Notebook({ zh, showDates }: { zh: boolean; showDates: boolean }) {
  const posts = [...(entries as Entry[])].sort((a, b) => b.published.localeCompare(a.published));
  if (!posts.length) return null;
  return <section className="mt-6">
    <h4 className="mb-2 font-serif text-xl font-semibold">{zh ? '随笔' : 'Notebook'}</h4>
    {posts.map(post => (
    <details key={post.id} id={'note-' + post.id} className="border-t border-slate-200 dark:border-slate-700">
      <summary className="min-h-11 cursor-pointer py-2.5">
        <span className="text-base font-medium">{post.title}</span>
        {showDates && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
          {zh ? '随笔 · 发布' : 'Note · Published'} <time>{post.published}</time> · {zh ? '最近更新' : 'Updated'} <time>{post.updated}</time>
        </span>}
      </summary>
      <div className="mb-4 whitespace-pre-wrap break-words leading-8">{post.body}</div>
    </details>
    ))}
  </section>;
}
