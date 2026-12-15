const REVEAL_SELECTORS = [
  '.totem-heading',
  '.amenities-section__title',
  '.related-section__title',
  '.cabins-count',
  '.cabins-bento__slot',
  '.infra-bento__slot',
  '.infra-closing',
  '.nearby-bento__slot',
  '.nearby-mobile-metric',
  '.nearby-closing',
  '.nearby-cta-wrap',
  '.related-grid__item',
  '.amenity-item',
  '.base-el',
  '.elements-cta-wrap',
  '.room-details-cta',
  '.info-plate',
  '.rules-section__cta',
  '.map-legend__item',
  '.map-section__cta',
  '.map-canvas-wrap',
  '.contacts-group',
  '.contacts-card',
  '.contacts-map',
  '.documents-carousel',
  '.reviews-embed',
  '.site-footer__cta',
  '.site-footer__info',
].join(', ');

const CASCADE_SELECTORS = new Set([
  'cabins-bento__slot',
  'infra-bento__slot',
  'nearby-bento__slot',
  'related-grid__item',
  'amenity-item',
  'info-plate',
  'map-legend__item',
]);

function isCascadeTarget(el: HTMLElement): boolean {
  for (const cls of CASCADE_SELECTORS) {
    if (el.classList.contains(cls)) return true;
  }
  return false;
}

export function initReveal(): void {
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || typeof IntersectionObserver === 'undefined') return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTORS));
  if (!targets.length) return;

  const viewportH = window.innerHeight || document.documentElement.clientHeight || 800;
  const siblingCounters = new WeakMap<Element, number>();
  const toObserve: HTMLElement[] = [];

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    // Skip elements already visible in the initial viewport so above-the-fold paints immediately
    if (rect.top < viewportH * 0.96 && rect.bottom > 0) {
      continue;
    }

    el.classList.add('totem-reveal');

    if (isCascadeTarget(el) && el.parentElement) {
      const idx = siblingCounters.get(el.parentElement) ?? 0;
      siblingCounters.set(el.parentElement, idx + 1);
      const delayMs = Math.min(idx % 4, 3) * 70;
      if (delayMs > 0) {
        el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      }
    }

    toObserve.push(el);
  }

  if (!toObserve.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        target.classList.add('is-revealed');
        observer.unobserve(target);
      }
    },
    {
      threshold: 0.06,
      rootMargin: '0px 0px -24px 0px',
    }
  );

  for (const el of toObserve) {
    observer.observe(el);
  }
}
