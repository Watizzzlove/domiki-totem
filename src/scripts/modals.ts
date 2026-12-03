import {
  dispatchBookingOpen,
  escapeHtml,
  findCabinById,
  focusFirstInteractive,
  getRuntimeContent,
  trapFocusInModal,
} from './runtime';

function initCabinDetailModal(): void {
  const modal = document.getElementById('totem-cabin-modal');
  if (!modal) return;

  const dialog = modal.querySelector<HTMLElement>('[data-modal-dialog]');
  const titleEl = modal.querySelector<HTMLElement>('[data-cabin-title]');
  const specsEl = modal.querySelector<HTMLElement>('[data-cabin-specs]');
  const priceEl = modal.querySelector<HTMLElement>('[data-cabin-price]');
  const descEl = modal.querySelector<HTMLElement>('[data-cabin-desc]');
  const heroImgWrap = modal.querySelector<HTMLElement>('[data-cabin-hero-wrap]');
  const heroImg = modal.querySelector<HTMLImageElement>('[data-cabin-hero-img]');
  const thumbsWrap = modal.querySelector<HTMLElement>('[data-cabin-thumbs]');
  const prevBtn = modal.querySelector<HTMLButtonElement>('[data-gallery-prev]');
  const nextBtn = modal.querySelector<HTMLButtonElement>('[data-gallery-next]');
  const counterEl = modal.querySelector<HTMLElement>('[data-gallery-counter]');
  const bookBtn = modal.querySelector<HTMLButtonElement>('[data-cabin-book]');
  const mapBtn = modal.querySelector<HTMLButtonElement>('[data-cabin-map]');

  if (!dialog || !titleEl || !specsEl || !priceEl || !descEl || !heroImg || !thumbsWrap) return;

  let isOpen = false;
  let activeCabinId = '';
  let gallery: { src: string; alt: string }[] = [];
  let slideIdx = 0;
  let lastTrigger: HTMLElement | null = null;

  const renderSlide = (idx: number) => {
    if (!gallery.length) return;
    slideIdx = ((idx % gallery.length) + gallery.length) % gallery.length;
    const item = gallery[slideIdx];
    heroImgWrap?.classList.remove('is-loaded');
    heroImg.src = item.src;
    heroImg.alt = item.alt;
    if (heroImg.complete && heroImg.naturalWidth > 0) {
      heroImgWrap?.classList.add('is-loaded');
    } else {
      heroImg.onload = () => heroImgWrap?.classList.add('is-loaded');
    }
    if (counterEl) {
      counterEl.textContent = `${slideIdx + 1} / ${gallery.length}`;
    }
    thumbsWrap.querySelectorAll<HTMLButtonElement>('[data-thumb-idx]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.thumbIdx) === slideIdx);
    });
  };

  const openCabin = (cabinId: string) => {
    const cabin = findCabinById(cabinId);
    if (!cabin) return;

    activeCabinId = cabin.id;
    lastTrigger = document.activeElement as HTMLElement | null;

    titleEl.textContent = cabin.title;
    specsEl.textContent = cabin.specsLine;
    priceEl.textContent = cabin.priceLabel;
    descEl.textContent = cabin.description;

    gallery =
      cabin.gallery && cabin.gallery.length > 0
        ? cabin.gallery
        : [{ src: cabin.mainImage, alt: cabin.mainImageAlt }];

    thumbsWrap.innerHTML = gallery
      .map(
        (img, i) => `
      <button
        type="button"
        class="cabin-modal__thumb skeleton-surface${i === 0 ? ' is-active' : ''}"
        data-thumb-idx="${i}"
        aria-label="Фото ${i + 1}: ${escapeHtml(img.alt)}"
      >
        <img src="${escapeHtml(img.src)}" alt="" loading="lazy" decoding="async" />
      </button>
    `
      )
      .join('');

    thumbsWrap.querySelectorAll<HTMLButtonElement>('[data-thumb-idx]').forEach((btn) => {
      const thumbImg = btn.querySelector('img');
      if (thumbImg?.complete && thumbImg.naturalWidth > 0) {
        btn.classList.add('is-loaded');
      } else {
        thumbImg?.addEventListener('load', () => btn.classList.add('is-loaded'), { once: true });
      }
      btn.addEventListener('click', () => renderSlide(Number(btn.dataset.thumbIdx)));
    });

    if (prevBtn) prevBtn.hidden = gallery.length <= 1;
    if (nextBtn) nextBtn.hidden = gallery.length <= 1;
    if (counterEl) counterEl.hidden = gallery.length <= 1;
    thumbsWrap.hidden = gallery.length <= 1;

    renderSlide(0);

    if (mapBtn) {
      mapBtn.dataset.cabinMapIds = (cabin.mapIds || []).join(',');
      mapBtn.hidden = !document.getElementById('territory-map');
    }

    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => focusFirstInteractive(dialog));
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    lastTrigger?.focus();
  };

  prevBtn?.addEventListener('click', () => renderSlide(slideIdx - 1));
  nextBtn?.addEventListener('click', () => renderSlide(slideIdx + 1));

  bookBtn?.addEventListener('click', () => {
    const id = activeCabinId;
    close();
    dispatchBookingOpen({ cabinId: id });
  });

  mapBtn?.addEventListener('click', () => {
    const firstMapId = (mapBtn.dataset.cabinMapIds || '').split(',').filter(Boolean)[0];
    close();
    const mapSection = document.getElementById('territory-map');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (firstMapId) {
        window.dispatchEvent(new CustomEvent('totem:map-select', { detail: { mapId: firstMapId } }));
      }
    }
  });

  modal.querySelectorAll<HTMLElement>('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'ArrowLeft' && gallery.length > 1) {
      renderSlide(slideIdx - 1);
      return;
    }
    if (e.key === 'ArrowRight' && gallery.length > 1) {
      renderSlide(slideIdx + 1);
      return;
    }
    trapFocusInModal(dialog, e);
  });

  window.addEventListener('totem:open-cabin', (event) => {
    const customEvent = event as CustomEvent<{ cabinId: string }>;
    if (customEvent.detail?.cabinId) {
      openCabin(customEvent.detail.cabinId);
    }
  });
}

function initLegalModal(): void {
  const modal = document.getElementById('totem-legal-modal');
  if (!modal) return;

  const dialog = modal.querySelector<HTMLElement>('[data-modal-dialog]');
  const tabBtns = modal.querySelectorAll<HTMLButtonElement>('[data-legal-tab]');
  const docsPanel = modal.querySelector<HTMLElement>('[data-legal-panel="docs"]');
  const privacyPanel = modal.querySelector<HTMLElement>('[data-legal-panel="privacy"]');
  if (!dialog || !docsPanel || !privacyPanel) return;

  let isOpen = false;
  let lastTrigger: HTMLElement | null = null;

  const syncRuntimeSiteFields = () => {
    const data = getRuntimeContent();
    if (!data) return;
    modal.querySelectorAll<HTMLElement>('[data-legal-field]').forEach((el) => {
      const key = el.dataset.legalField;
      if (key === 'legalName') el.textContent = data.site.legalName;
      if (key === 'inn') el.textContent = data.site.inn;
      if (key === 'ogrnip') el.textContent = data.site.ogrnip;
      if (key === 'address') el.textContent = data.geography.address;
      if (key === 'phone') el.textContent = data.site.phoneDisplay;
      if (key === 'email') el.textContent = data.site.email;
    });
  };

  const setTab = (tab: 'docs' | 'privacy') => {
    tabBtns.forEach((btn) => {
      const active = btn.dataset.legalTab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    docsPanel.hidden = tab !== 'docs';
    privacyPanel.hidden = tab !== 'privacy';
  };

  const open = (tab: 'docs' | 'privacy') => {
    syncRuntimeSiteFields();
    setTab(tab);
    lastTrigger = document.activeElement as HTMLElement | null;
    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => focusFirstInteractive(dialog));
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    lastTrigger?.focus();
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setTab(btn.dataset.legalTab === 'privacy' ? 'privacy' : 'docs');
    });
  });

  modal.querySelectorAll<HTMLElement>('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    trapFocusInModal(dialog, e);
  });

  window.addEventListener('totem:open-legal', (event) => {
    const customEvent = event as CustomEvent<{ tab: 'docs' | 'privacy' }>;
    open(customEvent.detail?.tab === 'privacy' ? 'privacy' : 'docs');
  });
}

export function initModals(): void {
  initCabinDetailModal();
  initLegalModal();
}
