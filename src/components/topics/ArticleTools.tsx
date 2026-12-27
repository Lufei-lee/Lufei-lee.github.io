'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export default function ArticleTools({ zh }: { zh: boolean }) {
  const [resume, setResume] = useState('');
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = document.getElementById('article-top')!;
    const key = 'reading:' + location.pathname;
    const sections = Array.from(article.querySelectorAll<HTMLElement>('.essay-body [id]'));
    const previous = () => {
      try {
        const id = localStorage.getItem(key);
        if (!location.hash && id && sections.some(el => el.id === id)) setResume(id);
      } catch { /* Local progress is optional. */ }
    };
    previous();

    let last = '';
    let frame = 0;
    function update() {
      frame = 0;
      const { top, height } = article.getBoundingClientRect();
      const fraction = Math.min(1, Math.max(0, (110 - top) / Math.max(1, height - innerHeight + 110)));
      if (bar.current) bar.current.style.transform = 'scaleX(' + fraction + ')';
      const active = sections.findLast(el => el.getBoundingClientRect().top <= 150);
      if (!active || active.id === last) return;
      last = active.id;
      try { localStorage.setItem(key, active.id); } catch { /* Storage blocked. */ }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    function enlarge(e: MouseEvent) {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !(e.target instanceof Element)) return;
      const link = e.target.closest<HTMLAnchorElement>('figure a[href^="/topics/"]');
      const img = link?.querySelector('img');
      if (!link || !img || !dialog.current?.showModal) return;
      e.preventDefault();
      setImage({ src: link.href, alt: img.alt });
      setZoomed(false);
      dialog.current.showModal();
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule);
    article.addEventListener('click', enlarge);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      article.removeEventListener('click', enlarge);
    };
  }, []);

  const close = zh ? '关闭图片' : 'Close image';
  return <>
    <div className="article-tools">
      <Link href="/">{zh ? '← 返回主页' : '← Home'}</Link>
      {resume && <a href={'#' + resume} onClick={() => setResume('')}>{zh ? '继续阅读' : 'Resume reading'} →</a>}
      <button onClick={() => window.print()}>{zh ? '打印 / 保存 PDF' : 'Print / Save PDF'}</button>
    </div>
    <div className="essay-progress" aria-hidden="true" ref={bar}/>
    <dialog ref={dialog} className="essay-image-dialog" aria-label={zh ? '查看原图' : 'View original'} onClick={e => {
      if (e.target === dialog.current) dialog.current.close();
    }}>
      {image && <>
        <div>
          <button onClick={() => setZoomed(!zoomed)}>{zoomed ? (zh ? '适应屏幕' : 'Fit screen') : (zh ? '放大' : 'Zoom in')}</button>
          <a href={image.src} target="_blank" rel="noreferrer">{zh ? '原图 ↗' : 'Original ↗'}</a>
          <button onClick={() => dialog.current?.close()}>{close} ×</button>
        </div>
        <button className="essay-image-stage" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
          {/* The zoom view needs the original image, independent of the article srcset. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt}/>
        </button>
      </>}
    </dialog>
  </>;
}
