import Lenis from 'lenis';

type ScrollListener = (scrollY: number) => void;

let lenisInstance: Lenis | null = null;
let rafId: number | null = null;
let bodyClassObserver: MutationObserver | null = null;
let anchorClickBound = false;
const scrollListeners = new Set<ScrollListener>();

function getHeaderOffset(): number {
  if (window.innerWidth >= 1024) return -104;
  if (window.innerWidth >= 640) return -88;
  return -72;
}

function notifyScroll(scrollY: number): void {
  scrollListeners.forEach((cb) => cb(scrollY));
}

export function subscribeScroll(listener: ScrollListener): () => void {
  scrollListeners.add(listener);
  return () => scrollListeners.delete(listener);
}

export function scrollToTarget(target: string | HTMLElement): void {
  const el =
    typeof target === 'string'
      ? target === '#'
        ? document.documentElement
        : document.querySelector<HTMLElement>(target)
      : target;

  if (!el) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(el, {
      offset: el === document.documentElement ? 0 : getHeaderOffset(),
    });
    return;
  }

  el.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function initSmoothScroll(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced && !lenisInstance) {
    lenisInstance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenisInstance.on('scroll', ({ scroll }) => {
      notifyScroll(scroll);
    });

    const raf = (time: number) => {
      lenisInstance?.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const syncLockState = () => {
      if (!lenisInstance) return;
      if (document.body.classList.contains('is-locked')) {
        lenisInstance.stop();
      } else {
        lenisInstance.start();
      }
    };

    bodyClassObserver = new MutationObserver(syncLockState);
    bodyClassObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
    syncLockState();
  } else if (prefersReduced) {
    window.addEventListener(
      'scroll',
      () => notifyScroll(window.scrollY || window.pageYOffset || 0),
      { passive: true }
    );
  }

  if (!anchorClickBound) {
    anchorClickBound = true;
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;

      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;

      const dest = document.querySelector<HTMLElement>(hash);
      if (!dest) return;

      event.preventDefault();
      scrollToTarget(dest);
      history.replaceState(null, '', hash);
    });
  }
}

export function destroySmoothScroll(): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  bodyClassObserver?.disconnect();
  bodyClassObserver = null;
  lenisInstance?.destroy();
  lenisInstance = null;
}
