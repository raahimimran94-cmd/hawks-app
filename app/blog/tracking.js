'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function BlogInteractions({ topic, headings }) {
  const [activeHeading, setActiveHeading] = useState('');

  useEffect(() => {
    const tocHeadings = headings.map(heading => document.getElementById(heading.id)).filter(Boolean);
    if ('IntersectionObserver' in window && tocHeadings.length) {
      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveHeading(visible[0].target.id);
      }, { rootMargin: '-12% 0px -72% 0px', threshold: 0 });
      tocHeadings.forEach(heading => observer.observe(heading));
      return () => observer.disconnect();
    }
  }, [headings]);

  return <aside className="blog-toc" aria-label={`On this page: ${topic}`}>
    <p>On this page</p>
    <nav>{headings.map(heading => <a
      className={`blog-toc-level-${heading.level}${activeHeading === heading.id ? ' active' : ''}`}
      href={`#${heading.id}`}
      aria-current={activeHeading === heading.id ? 'location' : undefined}
      key={heading.id}
    >{heading.title}</a>)}</nav>
  </aside>;
}

export function BlogRouteTracking() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector('.blog-site');
    const article = root?.querySelector('[data-blog-post]');
    const topic = article?.getAttribute('data-blog-post') || pathname || '/blog';
    const onClick = event => {
      const link = event.target.closest?.('[data-cta]');
      if (!link || !root?.contains(link)) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'cta_click',
        cta_id: link.dataset.cta,
        page_topic: topic,
        destination: link.href,
      });
    };

    root?.addEventListener('click', onClick);
    if (!article) return () => root?.removeEventListener('click', onClick);

    const sentThresholds = new Set();
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const depth = scrollable <= 0 ? 100 : Math.round((window.scrollY / scrollable) * 100);
        for (const threshold of [50, 90]) {
          if (depth >= threshold && !sentThresholds.has(threshold)) {
            sentThresholds.add(threshold);
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({ event: 'blog_scroll_depth', scroll_depth: threshold, page_topic: topic });
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      root?.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname]);

  return null;
}
