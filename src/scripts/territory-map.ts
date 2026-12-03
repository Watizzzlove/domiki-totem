import { mapObjects } from '../data/map-layers';
import { dispatchCabinModalOpen, getRuntimeContent } from './runtime';
import { withBase } from '../lib/base';

interface PopupPayload {
  kind: 'cabin' | 'infra';
  groupKey: string;
  targetMapIds: string[];
  primaryMapId: string;
  title: string;
  summary: string;
  price: string;
  cabinId?: string;
  href?: string;
}

export function initTerritoryMap(): void {
  const root = document.getElementById('territory-map');
  if (!root) return;

  const canvas = root.querySelector<HTMLElement>('[data-map-canvas]');
  const popup = root.querySelector<HTMLElement>('[data-map-popup]');
  const popupTitle = root.querySelector<HTMLElement>('[data-map-popup-title]');
  const popupSummary = root.querySelector<HTMLElement>('[data-map-popup-summary]');
  const popupPrice = root.querySelector<HTMLElement>('[data-map-popup-price]');
  const popupAction = root.querySelector<HTMLButtonElement>('[data-map-popup-action]');
  const popupClose = root.querySelector<HTMLButtonElement>('[data-map-popup-close]');
  const legendItems = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-map-legend]'));
  const objectBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-map-object]'));

  if (!canvas || !popup || !popupTitle || !popupSummary || !popupPrice || !popupAction) return;

  let activePayload: PopupPayload | null = null;

  const buildPayloadForMapId = (mapId: string): PopupPayload | null => {
    const data = getRuntimeContent();
    const cabin = data?.cabins.find((c) => c.mapIds?.includes(mapId));
    if (cabin) {
      return {
        kind: 'cabin',
        groupKey: cabin.id,
        targetMapIds: cabin.mapIds,
        primaryMapId: mapId,
        title: cabin.title,
        summary: cabin.popupSummary || cabin.specsLine,
        price: cabin.priceLabel,
        cabinId: cabin.id,
      };
    }

    const legend = data?.mapLegend;
    if (mapId === 'object-pool') {
      return {
        kind: 'infra',
        groupKey: 'pool',
        targetMapIds: ['object-pool'],
        primaryMapId: 'object-pool',
        title: legend?.poolTitle || 'БАССЕЙН ДО +30°C',
        summary: 'Открытый подогреваемый бассейн 10×4 м с лежаками и подсветкой (08:00–23:00).',
        price: 'ВКЛЮЧЁН В ПРОЖИВАНИЕ',
        href: withBase('/territory/#element-pool'),
      };
    }
    if (mapId === 'object-banya') {
      return {
        kind: 'infra',
        groupKey: 'banya',
        targetMapIds: ['object-banya'],
        primaryMapId: 'object-banya',
        title: legend?.banyaTitle || 'РУССКАЯ БАНЯ НА ДРОВАХ',
        summary: 'Дровяная парная с обливным ведром, полотенцами, шапочками, тапочками и чаем.',
        price: '2 000 ₽ / ЧАС (ОТ 2 Ч)',
        href: withBase('/territory/#element-banya'),
      };
    }
    if (mapId === 'object-parking_near_cabin_90' || mapId === 'object-parking_main') {
      return {
        kind: 'infra',
        groupKey: 'parking',
        targetMapIds: ['object-parking_near_cabin_90', 'object-parking_main'],
        primaryMapId: mapId,
        title: legend?.parkingTitle || 'ПАРКОВКА (2 ЗОНЫ)',
        summary: 'Две охраняемые парковки под видеонаблюдением 24/7 рядом с домиками 30 и 90 м².',
        price: 'БЕСПЛАТНО ДЛЯ ГОСТЕЙ',
        href: withBase('/territory/#element-parking'),
      };
    }
    if (mapId === 'object-staff') {
      return {
        kind: 'infra',
        groupKey: 'staff',
        targetMapIds: ['object-staff'],
        primaryMapId: 'object-staff',
        title: legend?.staffTitle || 'ПЕРСОНАЛ · ВЪЕЗД 24/7',
        summary: `Закрытая территория 60 соток под охраной. ${data?.geography?.address || 'ул. Ленина, 71Б'}.`,
        price: 'АДМИНИСТРАТОР 24/7',
        href: withBase('/territory/#element-territory-kids'),
      };
    }
    return null;
  };

  const clearHover = () => {
    objectBtns.forEach((btn) => btn.classList.remove('is-hovered'));
    legendItems.forEach((btn) => btn.classList.remove('is-hovered'));
  };

  const setHover = (groupKey: string, mapIds: string[]) => {
    clearHover();
    objectBtns.forEach((btn) => {
      if (mapIds.includes(btn.dataset.mapObject || '')) {
        btn.classList.add('is-hovered');
      }
    });
    legendItems.forEach((btn) => {
      if (btn.dataset.mapLegend === groupKey) {
        btn.classList.add('is-hovered');
      }
    });
  };

  const LEFT_MOBILE_MAP_IDS = new Set([
    'object-cabin_30_1',
    'object-cabin_30_2',
    'object-cabin_30_3',
    'object-parking_near_cabin_90',
    'object-parking_main',
  ]);

  const positionPopup = (primaryMapId: string) => {
    const layer = mapObjects.find((o) => o.id === primaryMapId);

    if (window.innerWidth < 640) {
      if (layer && LEFT_MOBILE_MAP_IDS.has(primaryMapId)) {
        popup.dataset.placement = 'mobile-left';
        const canvasRect = canvas.getBoundingClientRect();
        const popupRect = popup.getBoundingClientRect();
        const popupW = popupRect.width || 204;
        const popupH = popupRect.height || 140;
        const pad = 8;

        const targetX = (layer.marker.canvasCenterLeftPct / 100) * canvasRect.width;
        const targetY = (layer.marker.canvasCenterTopPct / 100) * canvasRect.height;

        const rawLeft = targetX - popupW - 14;
        const clampedLeft = Math.max(pad, Math.min(canvasRect.width - popupW - pad, rawLeft));
        const rawTop = targetY - popupH / 2;
        const clampedTop = Math.max(pad, Math.min(canvasRect.height - popupH - pad, rawTop));

        popup.style.left = `${Math.round(clampedLeft)}px`;
        popup.style.top = `${Math.round(clampedTop)}px`;
        return;
      }

      popup.style.removeProperty('left');
      popup.style.removeProperty('top');
      popup.dataset.placement = 'mobile';
      return;
    }

    if (!layer) return;

    const x = layer.marker.canvasCenterLeftPct;
    const y = layer.marker.canvasCenterTopPct;

    // Decide horizontal & vertical anchor so popup always stays nicely inside map canvas
    const openLeft = x > 56;
    const openAbove = y > 58;

    const clampedX = Math.max(22, Math.min(78, x));
    const clampedY = Math.max(16, Math.min(82, y));

    popup.style.left = `${clampedX}%`;
    popup.style.top = `${clampedY}%`;
    popup.dataset.placement = `${openAbove ? 'top' : 'bottom'}-${openLeft ? 'left' : 'right'}`;
  };

  const selectMapIds = (primaryMapId: string, showPopup = true) => {
    const payload = buildPayloadForMapId(primaryMapId);
    if (!payload) return;

    activePayload = payload;
    objectBtns.forEach((btn) => {
      const id = btn.dataset.mapObject || '';
      const active = payload.targetMapIds.includes(id);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    legendItems.forEach((btn) => {
      const active = btn.dataset.mapLegend === payload.groupKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    popupTitle.textContent = payload.title;
    popupSummary.textContent = payload.summary;
    popupPrice.textContent = payload.price;
    popupAction.dataset.popupKind = payload.kind;

    if (showPopup) {
      popup.hidden = false;
      popup.classList.add('is-open');
      positionPopup(payload.primaryMapId);
    }
  };

  const hidePopup = () => {
    popup.classList.remove('is-open');
    popup.hidden = true;
    objectBtns.forEach((btn) => {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
    });
    legendItems.forEach((btn) => {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
    });
    activePayload = null;
  };

  // Wire canvas object interactions
  objectBtns.forEach((btn) => {
    const id = btn.dataset.mapObject || '';
    const groupKey = btn.dataset.mapGroup || '';
    const relatedIds = (btn.dataset.mapGroupIds || id).split(',').filter(Boolean);

    btn.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        setHover(groupKey, relatedIds);
      }
    });
    btn.addEventListener('pointerleave', clearHover);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectMapIds(id, true);
    });
  });

  // Wire legend interactions
  legendItems.forEach((item) => {
    const groupKey = item.dataset.mapLegend || '';
    const mapIds = (item.dataset.mapIds || '').split(',').filter(Boolean);
    const primaryMapId = mapIds[0];

    item.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        setHover(groupKey, mapIds);
      }
    });
    item.addEventListener('pointerleave', clearHover);
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      if (primaryMapId) {
        selectMapIds(primaryMapId, true);
      }
    });
  });

  popupAction.addEventListener('click', () => {
    if (!activePayload) return;
    if (activePayload.kind === 'cabin' && activePayload.cabinId) {
      dispatchCabinModalOpen(activePayload.cabinId);
    } else if (activePayload.href) {
      window.location.href = activePayload.href;
    }
  });

  popupClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    hidePopup();
  });

  canvas.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest('[data-map-object]') && !target.closest('[data-map-popup]')) {
      hidePopup();
    }
  });

  window.addEventListener('resize', () => {
    if (activePayload && !popup.hidden) {
      positionPopup(activePayload.primaryMapId);
    }
  });

  window.addEventListener('totem:map-select', (event) => {
    const customEvent = event as CustomEvent<{ mapId?: string }>;
    if (customEvent.detail?.mapId) {
      selectMapIds(customEvent.detail.mapId, true);
    }
  });
}
