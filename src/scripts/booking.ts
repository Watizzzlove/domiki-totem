import {
  escapeHtml,
  findCabinById,
  focusFirstInteractive,
  formatRub,
  getRuntimeContent,
  pluralizeRu,
  trapFocusInModal,
  type BookingRequestDetail,
} from './runtime';

interface BookingState {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  cabinId: string;
}

declare global {
  interface Window {
    BookingIframe?: new (config: Record<string, unknown>) => { init: () => void };
  }
}

let bnovoScriptPromise: Promise<void> | null = null;

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

function formatRuDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatShortRuDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 'Не выбрано';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function diffNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const t1 = Date.parse(checkIn);
  const t2 = Date.parse(checkOut);
  if (Number.isNaN(t1) || Number.isNaN(t2) || t2 <= t1) return 0;
  return Math.round((t2 - t1) / 86400000);
}

function loadBnovoIframeScript(): Promise<void> {
  if (window.BookingIframe) return Promise.resolve();
  if (bnovoScriptPromise) return bnovoScriptPromise;

  bnovoScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://widget.reservationsteps.ru/iframe/library/dist/booking_iframe.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      bnovoScriptPromise = null;
      reject(new Error('Не удалось загрузить модуль бронирования Bnovo'));
    };
    document.head.appendChild(script);
  });

  return bnovoScriptPromise;
}

export function initBooking(): void {
  const todayIso = toIsoDate(new Date());
  const state: BookingState = {
    checkIn: '',
    checkOut: '',
    adults: 2,
    children: 0,
    cabinId: '',
  };

  const capsules = Array.from(document.querySelectorAll<HTMLElement>('[data-booking-search]'));

  const syncCapsulesUI = () => {
    const data = getRuntimeContent();
    capsules.forEach((capsule) => {
      const checkInInput = capsule.querySelector<HTMLInputElement>('[data-booking-checkin]');
      const checkOutInput = capsule.querySelector<HTMLInputElement>('[data-booking-checkout]');
      const checkInDisplay = capsule.querySelector<HTMLElement>('[data-booking-checkin-label]');
      const checkOutDisplay = capsule.querySelector<HTMLElement>('[data-booking-checkout-label]');
      const guestsDisplay = capsule.querySelector<HTMLElement>('[data-booking-guests-label]');
      const categoryDisplay = capsule.querySelector<HTMLElement>('[data-booking-category-label]');
      const adultsCountEl = capsule.querySelector<HTMLElement>('[data-adults-value]');
      const childrenCountEl = capsule.querySelector<HTMLElement>('[data-children-value]');

      if (checkInInput) {
        checkInInput.min = todayIso;
        if (checkInInput.value !== state.checkIn) checkInInput.value = state.checkIn;
      }
      if (checkOutInput) {
        checkOutInput.min = state.checkIn ? addDays(state.checkIn, 1) : addDays(todayIso, 1);
        if (checkOutInput.value !== state.checkOut) checkOutInput.value = state.checkOut;
      }

      if (checkInDisplay) {
        checkInDisplay.textContent = state.checkIn ? formatRuDate(state.checkIn) : 'Выберите дату';
        checkInDisplay.classList.toggle('is-placeholder', !state.checkIn);
      }
      if (checkOutDisplay) {
        checkOutDisplay.textContent = state.checkOut ? formatRuDate(state.checkOut) : 'Выберите дату';
        checkOutDisplay.classList.toggle('is-placeholder', !state.checkOut);
      }

      const totalGuests = state.adults + state.children;
      if (guestsDisplay) {
        const guestWord = pluralizeRu(totalGuests, 'гость', 'гостя', 'гостей');
        guestsDisplay.textContent = `${totalGuests} ${guestWord}`;
      }
      if (adultsCountEl) adultsCountEl.textContent = String(state.adults);
      if (childrenCountEl) childrenCountEl.textContent = String(state.children);

      if (categoryDisplay) {
        if (!state.cabinId) {
          categoryDisplay.textContent = 'Все домики';
          categoryDisplay.classList.add('is-placeholder');
        } else {
          const cabin = data?.cabins.find((c) => c.id === state.cabinId);
          categoryDisplay.textContent = cabin ? `${cabin.areaSqm} м² · ${cabin.guestsSummary}` : 'Выбран домик';
          categoryDisplay.classList.remove('is-placeholder');
        }
      }

      capsule.querySelectorAll<HTMLElement>('[data-category-option]').forEach((opt) => {
        opt.classList.toggle('is-selected', (opt.dataset.categoryOption || '') === state.cabinId);
        opt.setAttribute('aria-selected', String((opt.dataset.categoryOption || '') === state.cabinId));
      });
    });
  };

  const closeAllDropdowns = (except?: HTMLElement) => {
    capsules.forEach((capsule) => {
      capsule.querySelectorAll<HTMLElement>('[data-dropdown-panel]').forEach((panel) => {
        if (except && panel === except) return;
        panel.hidden = true;
        panel.closest('[data-dropdown-host]')?.querySelector('[data-dropdown-trigger]')?.setAttribute('aria-expanded', 'false');
      });
    });
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target || !target.closest('[data-dropdown-host]')) {
      closeAllDropdowns();
    }
  });

  // Modal controller
  const modal = document.getElementById('totem-booking-modal');
  const modalDialog = modal?.querySelector<HTMLElement>('[data-modal-dialog]') ?? null;
  const modalBody = modal?.querySelector<HTMLElement>('[data-bnovo-modal-body]') ?? null;
  const modalTitle = modal?.querySelector<HTMLElement>('[data-bnovo-modal-title]') ?? null;
  const modalSubtitle = modal?.querySelector<HTMLElement>('[data-bnovo-modal-subtitle]') ?? null;

  let modalOpen = false;
  let lastActiveElement: HTMLElement | null = null;

  const closeModal = () => {
    if (!modal || !modalOpen) return;
    modalOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (modalBody) modalBody.innerHTML = '';
    lastActiveElement?.focus();
  };

  modal?.querySelectorAll<HTMLElement>('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (!modalOpen || !modalDialog) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    trapFocusInModal(modalDialog, e);
  });

  const buildBnovoUrl = (): string => {
    const data = getRuntimeContent();
    const bnovo = data?.bnovo;
    const uid = bnovo?.uid?.trim() || '';
    const base = bnovo?.customBaseUrl?.trim()
      ? bnovo.customBaseUrl.trim().replace(/\/+$/, '')
      : `https://reservationsteps.ru/rooms/index/${encodeURIComponent(uid)}`;

    const params = new URLSearchParams();
    if (state.checkIn) params.set('dfrom', state.checkIn);
    if (state.checkOut) params.set('dto', state.checkOut);
    params.set('adults', String(state.adults));
    if (state.children > 0) params.set('children', String(state.children));

    const selectedCabin = findCabinById(state.cabinId);
    if (selectedCabin?.bnovoRoomId?.trim()) {
      params.set('onlyrooms', selectedCabin.bnovoRoomId.trim());
    }

    const qs = params.toString();
    return qs ? `${base}${base.includes('?') ? '&' : '?'}${qs}` : base;
  };

  const renderFallbackBookingSummary = () => {
    if (!modalBody || !modalTitle || !modalSubtitle) return;
    const data = getRuntimeContent();
    const site = data?.site;
    const geo = data?.geography;
    const cabins = data?.cabins ?? [];
    const selectedCabin = findCabinById(state.cabinId);
    const nights = diffNights(state.checkIn, state.checkOut);
    const totalGuests = state.adults + state.children;

    modalTitle.textContent = selectedCabin ? selectedCabin.title : 'БРОНИРОВАНИЕ В ТОТЕМ';
    modalSubtitle.textContent =
      data?.bnovo?.enabled && data?.bnovo?.uid
        ? 'Прямое подтверждение или консультация администратора'
        : 'Подберём свободный домик и подтвердим бронь напрямую без комиссии';

    const guestStr = `${state.adults} ${pluralizeRu(state.adults, 'взрослый', 'взрослых', 'взрослых')}${
      state.children > 0 ? ` + ${state.children} ${pluralizeRu(state.children, 'ребёнок', 'ребёнка', 'детей')}` : ''
    } (${totalGuests})`;

    const priceEstimate =
      selectedCabin && nights > 0
        ? `Предварительный расчёт: от ${formatRub(selectedCabin.priceFromRub * nights)} за ${nights} ${pluralizeRu(nights, 'ночь', 'ночи', 'ночей')}`
        : selectedCabin
          ? `Стоимость: ${selectedCabin.priceLabel}`
          : 'Домики от 5 000 ₽ / ночь · бассейн +30 °C и парковка включены';

    const cabinChipsHtml = cabins
      .map((c) => {
        const active = c.id === state.cabinId ? ' is-active' : '';
        return `<button type="button" class="booking-modal__chip${active}" data-modal-pick-cabin="${escapeHtml(c.id)}">${escapeHtml(String(c.areaSqm))} м² · ${escapeHtml(formatRub(c.priceFromRub))}</button>`;
      })
      .join('');

    const datesLabel =
      state.checkIn && state.checkOut
        ? `${formatShortRuDate(state.checkIn)} — ${formatShortRuDate(state.checkOut)}${nights > 0 ? ` (${nights} ноч.)` : ''}`
        : state.checkIn
          ? `Заезд ${formatShortRuDate(state.checkIn)} · выезд не выбран`
          : 'Даты можно уточнить с администратором';

    modalBody.innerHTML = `
      <div class="booking-modal__summary">
        <div class="booking-modal__summary-grid">
          <div class="booking-modal__summary-cell">
            <span class="booking-modal__k">ДАТЫ ОТДЫХА</span>
            <strong class="booking-modal__v">${escapeHtml(datesLabel)}</strong>
          </div>
          <div class="booking-modal__summary-cell">
            <span class="booking-modal__k">ГОСТИ</span>
            <strong class="booking-modal__v">${escapeHtml(guestStr)}</strong>
          </div>
        </div>

        <div class="booking-modal__chips-wrap">
          <span class="booking-modal__k">КАТЕГОРИЯ ДОМИКА</span>
          <div class="booking-modal__chips">
            <button type="button" class="booking-modal__chip${!state.cabinId ? ' is-active' : ''}" data-modal-pick-cabin="">Все домики</button>
            ${cabinChipsHtml}
          </div>
        </div>

        <div class="booking-modal__estimate">
          <p>${escapeHtml(priceEstimate)}</p>
        </div>

        <div class="booking-modal__contacts">
          <p class="booking-modal__contacts-note">
            ${escapeHtml(site?.receptionHours || 'Администратор 24/7')} · ${escapeHtml(geo?.address || 'ул. Ленина, 71Б, Дивноморское')}
          </p>
          <div class="booking-modal__cta-row">
            <a class="booking-modal__primary-btn" href="${escapeHtml(site?.phoneHref || 'tel:+79286624522')}">
              ПОЗВОНИТЬ · ${escapeHtml(site?.phoneDisplay || '8 (928) 662-45-22')}
            </a>
            <a class="booking-modal__secondary-btn" href="mailto:${escapeHtml(site?.email || 'Domikitotem@mail.ru')}?subject=${encodeURIComponent('Бронирование домика в ТОТЕМ')}">
              НАПИСАТЬ НА ПОЧТУ
            </a>
          </div>
        </div>
      </div>
    `;

    modalBody.querySelectorAll<HTMLButtonElement>('[data-modal-pick-cabin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cabinId = btn.dataset.modalPickCabin || '';
        syncCapsulesUI();
        renderFallbackBookingSummary();
      });
    });
  };

  const executeBookingFlow = async () => {
    const data = getRuntimeContent();
    const bnovo = data?.bnovo;
    const hasUid = Boolean(bnovo?.enabled && bnovo?.uid?.trim());

    if (hasUid && bnovo?.mode === 'redirect') {
      const targetUrl = buildBnovoUrl();
      if (bnovo.openInNewTab) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = targetUrl;
      }
      return;
    }

    if (!modal || !modalDialog || !modalBody || !modalTitle || !modalSubtitle) return;

    lastActiveElement = document.activeElement as HTMLElement | null;
    modalOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');

    if (!hasUid) {
      renderFallbackBookingSummary();
      requestAnimationFrame(() => focusFirstInteractive(modalDialog));
      return;
    }

    const uid = bnovo!.uid.trim();
    const selectedCabin = findCabinById(state.cabinId);
    modalTitle.textContent = selectedCabin ? `БРОНИРОВАНИЕ · ${selectedCabin.title}` : 'ОНЛАЙН-БРОНИРОВАНИЕ ТОТЕМ';
    modalSubtitle.textContent = 'Актуальная доступность и мгновенное подтверждение через Bnovo';

    const directUrl = buildBnovoUrl();
    modalBody.innerHTML = `
      <div class="bnovo-frame-wrap">
        <div class="bnovo-frame-loading" data-bnovo-loader>
          <span class="bnovo-spinner" aria-hidden="true"></span>
          <span>Загружаем свободные даты Bnovo…</span>
        </div>
        <div id="bnovo-widget-container" class="bnovo-widget-container"></div>
        <div class="bnovo-frame-fallback">
          <a href="${escapeHtml(directUrl)}" target="_blank" rel="noopener noreferrer" class="bnovo-direct-link">
            Открыть модуль бронирования в отдельной вкладке →
          </a>
        </div>
      </div>
    `;

    requestAnimationFrame(() => focusFirstInteractive(modalDialog));

    try {
      await loadBnovoIframeScript();
      if (!modalOpen || !window.BookingIframe) return;

      const roomsParam = selectedCabin?.bnovoRoomId?.trim() || undefined;
      const widget = new window.BookingIframe({
        html_id: 'bnovo-widget-container',
        uid,
        lang: bnovo?.lang || 'ru',
        width: 'auto',
        height: 'auto',
        rooms: roomsParam,
        IsMobile: window.innerWidth < 640 ? '1' : '0',
        scroll_to_rooms: bnovo?.scrollToRooms ? 'on' : 'off',
        ...(state.checkIn ? { dfrom: state.checkIn } : {}),
        ...(state.checkOut ? { dto: state.checkOut } : {}),
        adults: String(state.adults),
      });
      widget.init();
      const loader = modalBody.querySelector<HTMLElement>('[data-bnovo-loader]');
      if (loader) loader.hidden = true;
    } catch {
      if (modalOpen) {
        renderFallbackBookingSummary();
      }
    }
  };

  // Wire capsule interactions
  capsules.forEach((capsule) => {
    const checkInInput = capsule.querySelector<HTMLInputElement>('[data-booking-checkin]');
    const checkOutInput = capsule.querySelector<HTMLInputElement>('[data-booking-checkout]');

    capsule.querySelectorAll<HTMLElement>('[data-date-field]').forEach((field) => {
      field.addEventListener('click', () => {
        const input = field.querySelector<HTMLInputElement>('input[type="date"]');
        if (input && typeof (input as HTMLInputElement & { showPicker?: () => void }).showPicker === 'function') {
          try {
            (input as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
          } catch {
            input.focus();
          }
        }
      });
    });

    checkInInput?.addEventListener('change', () => {
      state.checkIn = checkInInput.value;
      if (state.checkIn && (!state.checkOut || state.checkOut <= state.checkIn)) {
        state.checkOut = addDays(state.checkIn, 2);
      }
      syncCapsulesUI();
    });

    checkOutInput?.addEventListener('change', () => {
      state.checkOut = checkOutInput.value;
      if (state.checkIn && state.checkOut && state.checkOut <= state.checkIn) {
        state.checkOut = addDays(state.checkIn, 1);
      }
      syncCapsulesUI();
    });

    // Popover triggers (Guests & Category)
    capsule.querySelectorAll<HTMLElement>('[data-dropdown-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const host = trigger.closest<HTMLElement>('[data-dropdown-host]');
        const panel = host?.querySelector<HTMLElement>('[data-dropdown-panel]');
        if (!panel) return;
        const willOpen = panel.hidden;
        closeAllDropdowns(panel);
        panel.hidden = !willOpen;
        trigger.setAttribute('aria-expanded', String(willOpen));
      });
    });

    // Guests steppers
    capsule.querySelector<HTMLButtonElement>('[data-adults-dec]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.adults = Math.max(1, state.adults - 1);
      syncCapsulesUI();
    });
    capsule.querySelector<HTMLButtonElement>('[data-adults-inc]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.adults = Math.min(8, state.adults + 1);
      syncCapsulesUI();
    });
    capsule.querySelector<HTMLButtonElement>('[data-children-dec]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.children = Math.max(0, state.children - 1);
      syncCapsulesUI();
    });
    capsule.querySelector<HTMLButtonElement>('[data-children-inc]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.children = Math.min(6, state.children + 1);
      syncCapsulesUI();
    });

    // Category options
    capsule.querySelectorAll<HTMLElement>('[data-category-option]').forEach((option) => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        state.cabinId = option.dataset.categoryOption || '';
        syncCapsulesUI();
        closeAllDropdowns();
      });
    });

    // Submit form
    capsule.addEventListener('submit', (event) => {
      event.preventDefault();
      closeAllDropdowns();
      void executeBookingFlow();
    });
  });

  window.addEventListener('totem:open-booking', (event) => {
    const customEvent = event as CustomEvent<BookingRequestDetail>;
    const detail = customEvent.detail ?? {};
    if (detail.cabinId !== undefined) state.cabinId = detail.cabinId;
    if (detail.checkIn) state.checkIn = detail.checkIn;
    if (detail.checkOut) state.checkOut = detail.checkOut;
    if (detail.adults) state.adults = detail.adults;
    if (detail.children !== undefined) state.children = detail.children;
    syncCapsulesUI();
    void executeBookingFlow();
  });

  syncCapsulesUI();
}
