import entries from '../../../public/writing/entries.json';

interface Entry {
  id: string;
  title: string;
  body: string;
  published: string;
  updated: string;
}

export default function Notebook({ zh, showDates }: { zh: boolean; showDates: boolean }) {
  const posts: Entry[] = entries;
  return posts.map(post => (
    <details key={post.id} id={'note-' + post.id} className="my-3 rounded-lg border border-slate-300 px-4 py-3 dark:border-slate-700">
      <summary className="cursor-pointer">
        <strong>{post.title}</strong>
        {showDates && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
          {zh ? '随笔 · 发布' : 'Note · Published'} <time>{post.published}</time> · {zh ? '最近更新' : 'Updated'} <time>{post.updated}</time>
        </span>}
      </summary>
      <div className="mt-4 whitespace-pre-wrap break-words leading-8">{post.body}</div>
    </details>
  ));
}
