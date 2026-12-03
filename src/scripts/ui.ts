import {
  dispatchBookingOpen,
  dispatchCabinModalOpen,
  dispatchLegalModalOpen,
  focusFirstInteractive,
  trapFocusInModal,
} from './runtime';
import { scrollToTarget } from './smooth-scroll';
import { withBase } from '../lib/base';

function initBurgerMenu(): void {
  const openBtn = document.querySelector<HTMLButtonElement>('[data-burger-open]');
  const overlay = document.querySelector<HTMLElement>('[data-burger-overlay]');
  const drawer = document.querySelector<HTMLElement>('[data-burger-drawer]');
  if (!openBtn || !overlay || !drawer) return;

  const closeBtns = overlay.querySelectorAll<HTMLElement>('[data-burger-close]');
  const navLinks = overlay.querySelectorAll<HTMLElement>('[data-burger-link]');
  let isOpen = false;
  let lastTrigger: HTMLElement | null = null;

  const syncOrigin = () => {
    const rect = openBtn.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const cx = Math.round(rect.left + rect.width / 2);
      const cy = Math.round(rect.top + rect.height / 2);
      overlay.style.setProperty('--cx', `${cx}px`);
      overlay.style.setProperty('--cy', `${cy}px`);
    }
  };

  const open = () => {
    if (isOpen) return;
    isOpen = true;
    lastTrigger = openBtn;
    syncOrigin();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => focusFirstInteractive(drawer));
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    syncOrigin();
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    lastTrigger?.focus();
  };

  openBtn.addEventListener('click', () => (isOpen ? close() : open()));
  closeBtns.forEach((btn) => btn.addEventListener('click', close));
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      close();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    trapFocusInModal(drawer, e);
  });

  window.addEventListener('resize', () => {
    if (isOpen && window.innerWidth >= 640) {
      close();
    }
  });

  // Close drawer cleanly before any programmatic modal opens from inside burger
  overlay.querySelectorAll('[data-action="open-booking"]').forEach((btn) => {
    btn.addEventListener('click', () => close(), true);
  });
}

function initImageLoadStates(): void {
  const surfaces = document.querySelectorAll<HTMLElement>('.skeleton-surface');
  surfaces.forEach((surface) => {
    const img = surface.querySelector<HTMLImageElement>('img');
    if (!img) {
      surface.classList.add('is-loaded');
      return;
    }

    const markLoaded = () => surface.classList.add('is-loaded');

    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    } else {
      img.addEventListener('load', markLoaded, { once: true });
      img.addEventListener('error', markLoaded, { once: true });
    }
  });
}

function initGlobalActions(): void {
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const legalTrigger = target.closest<HTMLElement>('[data-open-legal]');
    if (legalTrigger) {
      event.preventDefault();
      const tab = legalTrigger.dataset.openLegal === 'privacy' ? 'privacy' : 'docs';
      dispatchLegalModalOpen(tab);
      return;
    }

    const actionEl = target.closest<HTMLElement>('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    if (action === 'open-booking') {
      event.preventDefault();
      const cabinId = actionEl.dataset.cabinId || undefined;
      dispatchBookingOpen({ cabinId });
      return;
    }

    if (action === 'open-cabin') {
      event.preventDefault();
      const cabinId = actionEl.dataset.cabinId;
      if (cabinId) {
        dispatchCabinModalOpen(cabinId);
      }
      return;
    }

    if (action === 'scroll-map') {
      event.preventDefault();
      const mapEl = document.getElementById('territory-map');
      if (mapEl) {
        scrollToTarget(mapEl);
      } else {
        window.location.href = withBase('/#territory-map');
      }
    }
  });
}

function initHeaderScrollBehavior(): void {
  const nav = document.querySelector<HTMLElement>('[data-site-nav]');
  const capsule = nav?.querySelector<HTMLElement>('[data-nav-capsule]');
  const pill = nav?.querySelector<HTMLButtonElement>('[data-nav-expand]');
  if (!nav || !capsule || !pill) return;

  const TOP_LOCK_Y = 48;
  const COLLAPSE_DELTA = 10;
  const EXPAND_DELTA = 10;

  let isCollapsed = false;
  let lastY = window.scrollY || window.pageYOffset || 0;
  let accDelta = 0;
  let lastDir: 1 | -1 | 0 = 0;
  let ticking = false;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  const setCollapsed = (next: boolean) => {
    if (next === isCollapsed) return;
    isCollapsed = next;
    nav.classList.toggle('is-collapsed', next);
    pill.setAttribute('aria-expanded', String(!next));
    pill.tabIndex = next ? 0 : -1;
  };

  const expandManually = () => {
    if (!isCollapsed) return;
    accDelta = 0;
    lastDir = 0;
    setCollapsed(false);
  };

  capsule.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && canHover.matches) {
      expandManually();
    }
  });

  capsule.addEventListener('click', (event) => {
    if (!isCollapsed) return;
    event.preventDefault();
    expandManually();
  });

  pill.addEventListener('click', expandManually);

  const handleScrollPosition = (currentY: number) => {
    if (document.body.classList.contains('is-locked')) {
      lastY = currentY;
      return;
    }

    if (currentY <= TOP_LOCK_Y) {
      accDelta = 0;
      lastDir = 0;
      lastY = currentY;
      setCollapsed(false);
      return;
    }

    const dy = currentY - lastY;
    lastY = currentY;
    if (Math.abs(dy) < 0.5) return;

    const dir: 1 | -1 = dy > 0 ? 1 : -1;
    if (dir !== lastDir) {
      accDelta = 0;
      lastDir = dir;
    }
    accDelta += Math.abs(dy);

    if (dir === 1 && accDelta >= COLLAPSE_DELTA) {
      accDelta = 0;
      setCollapsed(true);
    } else if (dir === -1 && accDelta >= EXPAND_DELTA) {
      accDelta = 0;
      setCollapsed(false);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        handleScrollPosition(window.scrollY || window.pageYOffset || 0);
      });
    },
    { passive: true }
  );
}

function initRevealFooter(): void {
  const footer = document.querySelector<HTMLElement>('[data-reveal-footer]');
  const bottom = footer?.querySelector<HTMLElement>('[data-footer-bottom]');
  if (!footer || !bottom) return;

  const syncCurtain = () => {
    const bottomHeight = Math.ceil(bottom.getBoundingClientRect().height);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fitsViewport = bottomHeight > 0 && bottomHeight < window.innerHeight * 0.85;

    if (!prefersReduced && fitsViewport) {
      footer.classList.add('is-curtain-ready');
      footer.style.setProperty('--footer-bottom-height', `${bottomHeight}px`);
    } else {
      footer.classList.remove('is-curtain-ready');
      footer.style.removeProperty('--footer-bottom-height');
    }
  };

  syncCurtain();

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(syncCurtain);
    ro.observe(bottom);
  }
  window.addEventListener('resize', syncCurtain, { passive: true });

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          footer.classList.toggle('is-bottom-visible', entry.isIntersecting);
        });
      },
      { rootMargin: '140px 0px' }
    );
    io.observe(footer);
  } else {
    footer.classList.add('is-bottom-visible');
  }
}

export function initUi(): void {
  initBurgerMenu();
  initHeaderScrollBehavior();
  initRevealFooter();
  initImageLoadStates();
  initGlobalActions();
}
