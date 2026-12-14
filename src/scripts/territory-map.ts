import { getRuntimeContent } from './runtime';
import { scrollToTarget } from './smooth-scroll';
import { withBase } from '../lib/base';

interface ActiveState {
  legendId: string;
  primaryMapId: string;
  targetMapIds: string[];
  ctaHref: string;
}

export function initTerritoryMap(): void {
  const roots = Array.from(document.querySelectorAll<HTMLElement>('#territory-map'));
  if (!roots.length) return;

  roots.forEach((root) => {
    const canvas = root.querySelector<HTMLElement>('[data-map-canvas]');
    const popup = root.querySelector<HTMLElement>('[data-map-popup]');
    const popupTitle = root.querySelector<HTMLElement>('[data-map-popup-title]');
    const popupSummary = root.querySelector<HTMLElement>('[data-map-popup-summary]');
    const popupPrice = root.querySelector<HTMLElement>('[data-map-popup-price]');
    const popupAction = root.querySelector<HTMLAnchorElement>('[data-map-popup-action]');
    const popupActionLabel = root.querySelector<HTMLElement>('[data-map-popup-action-label]');
    const popupClose = root.querySelector<HTMLButtonElement>('[data-map-popup-close]');
    const legendItems = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-map-legend]'));
    const objectBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-map-object]'));
    const pinBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-map-pin]'));

    if (!canvas || !popup || !popupTitle || !popupSummary || !popupPrice || !popupAction) return;

    let activeState: ActiveState | null = null;

    const getLegendById = (legendId: string) => {
      const data = getRuntimeContent();
      return data?.territoryMap?.legendItems.find((i) => i.id === legendId) ?? null;
    };

    const getLegendByMapId = (mapObjectId: string) => {
      const data = getRuntimeContent();
      return data?.territoryMap?.legendItems.find((i) => i.mapObjectIds.includes(mapObjectId)) ?? null;
    };

    const getPinCoords = (mapObjectId: string): { x: number; y: number } => {
      const data = getRuntimeContent();
      const pin = data?.territoryMap?.pins.find((p) => p.mapObjectId === mapObjectId);
      if (!pin) return { x: 50, y: 50 };
      if (window.innerWidth >= 1024) return { x: pin.coords.desktop.cxPct, y: pin.coords.desktop.cyPct };
      if (window.innerWidth >= 640) return { x: pin.coords.tablet.cxPct, y: pin.coords.tablet.cyPct };
      return { x: pin.coords.mobile.cxPct, y: pin.coords.mobile.cyPct };
    };

    const clearHover = () => {
      objectBtns.forEach((b) => b.classList.remove('is-hovered'));
      pinBtns.forEach((b) => b.classList.remove('is-hovered'));
      legendItems.forEach((b) => b.classList.remove('is-hovered'));
    };

    const setHover = (legendId: string, mapIds: string[]) => {
      clearHover();
      objectBtns.forEach((b) => {
        if (mapIds.includes(b.dataset.mapObject || '')) b.classList.add('is-hovered');
      });
      pinBtns.forEach((b) => {
        if (mapIds.includes(b.dataset.mapPin || '')) b.classList.add('is-hovered');
      });
      legendItems.forEach((b) => {
        if (b.dataset.mapLegend === legendId) b.classList.add('is-hovered');
      });
    };

    const positionPopup = (primaryMapId: string) => {
      const { x, y } = getPinCoords(primaryMapId);

      if (window.innerWidth < 640) {
        popup.style.removeProperty('left');
        popup.style.removeProperty('top');
        // Put popup in top free zone if pin is in lower half, otherwise bottom free zone
        popup.dataset.placement = y > 52 ? 'mobile-top' : 'mobile-bottom';
        return;
      }

      const openLeft = x > 55;
      const openAbove = y > 56;
      const clampedX = Math.max(18, Math.min(82, x));
      const clampedY = Math.max(14, Math.min(84, y));

      popup.style.left = `${clampedX}%`;
      popup.style.top = `${clampedY}%`;
      popup.dataset.placement = `${openAbove ? 'top' : 'bottom'}-${openLeft ? 'left' : 'right'}`;
    };

    const hidePopup = () => {
      popup.hidden = true;
      popup.classList.remove('is-open');
      objectBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      pinBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      legendItems.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      activeState = null;
    };

    const selectItem = (legendId: string, primaryMapId: string) => {
      // Toggle off on repeat click of same pin/group
      if (activeState && activeState.legendId === legendId && activeState.primaryMapId === primaryMapId) {
        hidePopup();
        return;
      }

      const legend = getLegendById(legendId) || getLegendByMapId(primaryMapId);
      if (!legend) return;

      const resolvedHref = legend.ctaHref ? withBase(legend.ctaHref) : '';

      activeState = {
        legendId: legend.id,
        primaryMapId,
        targetMapIds: legend.mapObjectIds,
        ctaHref: resolvedHref,
      };

      objectBtns.forEach((b) => {
        const active = legend.mapObjectIds.includes(b.dataset.mapObject || '');
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      pinBtns.forEach((b) => {
        const active = legend.mapObjectIds.includes(b.dataset.mapPin || '');
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      legendItems.forEach((b) => {
        const active = b.dataset.mapLegend === legend.id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      popupTitle.textContent = legend.popupTitle || legend.title;
      popupSummary.textContent = legend.popupSummary;

      // Conditional price (Block 5.3 rule #4)
      if (legend.popupPrice) {
        popupPrice.textContent = legend.popupPrice;
        popupPrice.hidden = false;
      } else {
        popupPrice.textContent = '';
        popupPrice.hidden = true;
      }

      // Conditional CTA (Block 5.3 rule #4)
      if (resolvedHref) {
        popupAction.href = resolvedHref;
        if (popupActionLabel) popupActionLabel.textContent = legend.ctaLabel || 'ПОДРОБНЕЕ';
        popupAction.hidden = false;
      } else {
        popupAction.hidden = true;
      }

      popup.hidden = false;
      popup.classList.add('is-open');
      positionPopup(primaryMapId);
    };

    const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const bindCanvasTrigger = (btn: HTMLButtonElement, mapIdAttr: 'mapObject' | 'mapPin') => {
      const mapId = btn.dataset[mapIdAttr] || '';
      const groupKey = btn.dataset.mapGroup || '';
      const groupIds = (btn.dataset.mapGroupIds || mapId).split(',').filter(Boolean);

      btn.addEventListener('pointerenter', () => {
        if (canHover()) setHover(groupKey, groupIds);
      });
      btn.addEventListener('pointerleave', clearHover);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectItem(groupKey, mapId);
      });
    };

    objectBtns.forEach((btn) => bindCanvasTrigger(btn, 'mapObject'));
    pinBtns.forEach((btn) => bindCanvasTrigger(btn, 'mapPin'));

    legendItems.forEach((item) => {
      const groupKey = item.dataset.mapLegend || '';
      const mapIds = (item.dataset.mapIds || '').split(',').filter(Boolean);
      const primary = mapIds[0];

      item.addEventListener('pointerenter', () => {
        if (canHover()) setHover(groupKey, mapIds);
      });
      item.addEventListener('pointerleave', clearHover);
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (primary) selectItem(groupKey, primary);
      });
    });

    // Smooth-scroll in place if clicking an infra anchor on the current page (/territory/)
    popupAction.addEventListener('click', (e) => {
      const href = popupAction.getAttribute('href') || '';
      const hashIdx = href.indexOf('#');
      if (hashIdx === -1) return;
      const hash = href.slice(hashIdx);
      const targetPath = href.slice(0, hashIdx);
      const curPath = window.location.pathname;
      if (!targetPath || targetPath === curPath) {
        const dest = document.querySelector<HTMLElement>(hash);
        if (dest) {
          e.preventDefault();
          hidePopup();
          scrollToTarget(dest);
          history.replaceState(null, '', hash);
        }
      }
    });

    popupClose?.addEventListener('click', (e) => {
      e.stopPropagation();
      hidePopup();
    });

    canvas.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-map-object]') && !target.closest('[data-map-pin]') && !target.closest('[data-map-popup]')) {
        hidePopup();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeState) {
        hidePopup();
      }
    });

    window.addEventListener('resize', () => {
      if (activeState && !popup.hidden) {
        positionPopup(activeState.primaryMapId);
      }
    });
  });
}
