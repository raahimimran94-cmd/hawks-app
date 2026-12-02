'use client';
import { useEffect } from 'react';

export default function LandingMotion() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const selector = '.landing .section-intro, .process-grid article, .benefit-grid article, .example-card, .module-grid article, .faq details, .landing-end';
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('motion-visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.08 });
    document.querySelectorAll(selector).forEach((element, index) => {
      element.style.setProperty('--motion-delay', (index % 3) * 75 + 'ms');
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
