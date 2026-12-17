import { getRuntimeContent, pluralizeRu } from './runtime';
import { scrollToTarget } from './smooth-scroll';
import { withBase } from '../lib/base';

export interface BookingSearchPayload {
  checkIn: Date | null;
  checkOut: Date | null;
  adults: number;
  childrenAges: Array<number | null>;
}

interface CalendarState {
  mode: 'checkIn' | 'checkOut';
  checkIn: Date | null;
  checkOut: Date | null;
  hoverDate: Date | null;
  viewYear: number;
  viewMonth: number;
}

interface GuestsState {
  adults: number;
  childrenAges: Array<number | null>;
  expandedChildIdx: number | null;
}

const MONTHS_NOM = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTHS_GEN = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function sameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// Calendar cells represent civil dates in Divnomorskoye, even for a guest abroad.
function propertyToday(): Date {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Moscow', day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(new Date());
  const part = (type: string) => Number(parts.find(p => p.type === type)?.value);
  return new Date(part('year'), part('month') - 1, part('day'));
}

function validDates(from?: Date | null, to?: Date | null): boolean {
  return from instanceof Date && to instanceof Date && stripTime(from) >= propertyToday()
    && stripTime(to) > stripTime(from) && to.getFullYear() <= 9999;
}

function toBookingDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${day}-${m}-${y}`;
}

function formatShortDay(d: Date): string {
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

function formatFullRuDate(d: Date | null): string {
  if (!d) return '—';
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
}

function formatChildAge(age: number | null): string {
  if (age === null) return 'Указать возраст';
  if (age === 0) return 'До 1 года';
  return `${age} ${pluralizeRu(age, 'год', 'года', 'лет')}`;
}

function formatGuestsSummary(adults: number, childrenCount: number): string {
  const adultsPart = `${adults} ${pluralizeRu(adults, 'взрослый', 'взрослых', 'взрослых')}`;
  if (childrenCount <= 0) return adultsPart;
  const childrenPart = `${childrenCount} ${pluralizeRu(childrenCount, 'ребёнок', 'ребёнка', 'детей')}`;
  return `${adultsPart}, ${childrenPart}`;
}

const rules = import.meta.env.TOTEM_BNOVO_RULES;
const uidPattern = new RegExp(rules.uid);
const roomPattern = new RegExp(rules.room);

export function buildBnovoUrl(params: {
  checkIn?: Date | null;
  checkOut?: Date | null;
  adults?: number;
  childrenAges?: Array<number | null>;
  onlyRooms?: string;
}): string | null {
  const booking = getRuntimeContent()?.booking;
  const bnovo = booking?.bnovo;
  if (!params || !booking || bnovo?.enabled !== true || !rules.origins.includes(bnovo.bookingBaseUrl)
    || !rules.languages.includes(bnovo.lang) || typeof bnovo.uid !== 'string'
    || !bnovo.uid || !uidPattern.test(bnovo.uid)) return null;

  const url = new URL('/rooms/index/' + bnovo.uid, bnovo.bookingBaseUrl);
  const query = new URLSearchParams({ lang: bnovo.lang });
  if ('onlyRooms' in params) {
    const id = params.onlyRooms;
    if (typeof id !== 'string' || !id || !roomPattern.test(id)) return null;
    query.set('onlyrooms', id);
  }
  if ('checkIn' in params || 'checkOut' in params || 'adults' in params || 'childrenAges' in params) {
    const { checkIn, checkOut, adults, childrenAges = [] } = params;
    const n = booking.limits;
    if (!checkIn || !checkOut || !validDates(checkIn, checkOut) || !n
      || typeof adults !== 'number' || !Number.isInteger(adults) || adults < n.minAdults || adults > n.maxAdults
      || !Array.isArray(childrenAges) || childrenAges.length > n.maxChildren
      || adults + childrenAges.length > n.maxTotalGuests) return null;
    for (const age of childrenAges) {
      if (age === null || !Number.isInteger(age) || age < 0 || age > n.maxChildAge) return null;
    }
    query.set('dfrom', toBookingDate(checkIn));
    query.set('dto', toBookingDate(checkOut));
    query.set('adults', String(adults));
    // Bnovo expects a JSON array of ages, including zero for an infant.
    query.set('children', JSON.stringify(childrenAges));
  }
  url.search = query.toString();
  return url.toString();
}

function navigateToBookingUrl(url: string): void {
  const openInNewTab = getRuntimeContent()?.booking?.bnovo?.openInNewTab ?? true;
  if (openInNewTab) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    window.location.href = url;
  }
}

export function onBookingSearchSubmit(payload: BookingSearchPayload): void {
  window.dispatchEvent(new CustomEvent<BookingSearchPayload>('totem:booking-submit', { detail: payload }));
  const bnovoUrl = buildBnovoUrl({
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    adults: payload.adults,
    childrenAges: payload.childrenAges,
  });
  if (bnovoUrl) {
    navigateToBookingUrl(bnovoUrl);
    return;
  }

  const cabinsSection = document.getElementById('cabins');
  if (cabinsSection) {
    scrollToTarget(cabinsSection);
  } else {
    window.location.href = withBase('/#cabins');
  }
}

export function onCabinBookClick(bnovoRoomId: string, cabinId?: string): void {
  window.dispatchEvent(
    new CustomEvent<{ bnovoRoomId: string; cabinId?: string }>('totem:cabin-book', {
      detail: { bnovoRoomId, cabinId },
    })
  );
  const bnovoUrl = buildBnovoUrl({ onlyRooms: bnovoRoomId });
  if (bnovoUrl) {
    navigateToBookingUrl(bnovoUrl);
    return;
  }

  const contactsEl = document.getElementById('contacts');
  if (contactsEl) {
    scrollToTarget(contactsEl);
  } else {
    window.location.href = withBase('/information/#contacts');
  }
}

export function openGeneralBooking(): void {
  const bnovoUrl = buildBnovoUrl({});
  if (bnovoUrl) {
    navigateToBookingUrl(bnovoUrl);
    return;
  }

  const bookingSearch = document.querySelector<HTMLElement>('[data-booking-search]');
  if (bookingSearch) {
    scrollToTarget(bookingSearch);
    const datesTrigger = bookingSearch.querySelector<HTMLButtonElement>('[data-booking-trigger="dates"]');
    window.setTimeout(() => datesTrigger?.click(), 380);
    return;
  }

  const cabinsSection = document.getElementById('cabins');
  if (cabinsSection) {
    scrollToTarget(cabinsSection);
    return;
  }

  window.location.href = withBase('/#cabins');
}

declare global {
  interface Window {
    TotemBooking?: {
      onBookingSearchSubmit: typeof onBookingSearchSubmit;
      onCabinBookClick: typeof onCabinBookClick;
      buildBnovoUrl: typeof buildBnovoUrl;
    };
  }
}

export function initBooking(): void {
  window.TotemBooking = {
    onBookingSearchSubmit,
    onCabinBookClick,
    buildBnovoUrl,
  };

  const forms = Array.from(document.querySelectorAll<HTMLFormElement>('[data-booking-search]'));
  if (!forms.length) return;

  const data = getRuntimeContent();
  const limits = data?.booking?.limits ?? {
    minAdults: 1,
    maxAdults: 6,
    defaultAdults: 2,
    maxChildren: 4,
    maxTotalGuests: 6,
    maxChildAge: 17,
  };
  const datesPlaceholder = data?.booking?.labels?.datesPlaceholder || 'Выбрать даты';

  let today = propertyToday();

  forms.forEach((form) => {
    const calState: CalendarState = {
      mode: 'checkIn',
      checkIn: null,
      checkOut: null,
      hoverDate: null,
      viewYear: today.getFullYear(),
      viewMonth: today.getMonth(),
    };

    const guestsState: GuestsState = {
      adults: limits.defaultAdults || 2,
      childrenAges: [],
      expandedChildIdx: null,
    };

    const datesTrigger = form.querySelector<HTMLButtonElement>('[data-booking-trigger="dates"]');
    const guestsTrigger = form.querySelector<HTMLButtonElement>('[data-booking-trigger="guests"]');
    const datesPopup = form.querySelector<HTMLElement>('[data-booking-popup="dates"]');
    const guestsPopup = form.querySelector<HTMLElement>('[data-booking-popup="guests"]');
    const datesValueEl = form.querySelector<HTMLElement>('[data-booking-dates-value]');
    const guestsValueEl = form.querySelector<HTMLElement>('[data-booking-guests-value]');

    const tabCheckIn = form.querySelector<HTMLButtonElement>('[data-cal-mode="checkIn"]');
    const tabCheckOut = form.querySelector<HTMLButtonElement>('[data-cal-mode="checkOut"]');
    const prevMonthBtn = form.querySelector<HTMLButtonElement>('[data-cal-prev]');
    const nextMonthBtn = form.querySelector<HTMLButtonElement>('[data-cal-next]');
    const monthTitleEl = form.querySelector<HTMLElement>('[data-cal-month-title]');
    const gridEl = form.querySelector<HTMLElement>('[data-cal-grid]');
    const pillInEl = form.querySelector<HTMLElement>('[data-cal-pill="checkIn"]');
    const pillOutEl = form.querySelector<HTMLElement>('[data-cal-pill="checkOut"]');
    const textInEl = form.querySelector<HTMLElement>('[data-cal-text="checkIn"]');
    const textOutEl = form.querySelector<HTMLElement>('[data-cal-text="checkOut"]');

    const adultsDecBtn = form.querySelector<HTMLButtonElement>('[data-adults-dec]');
    const adultsIncBtn = form.querySelector<HTMLButtonElement>('[data-adults-inc]');
    const adultsValEl = form.querySelector<HTMLElement>('[data-adults-val]');
    const childrenDecBtn = form.querySelector<HTMLButtonElement>('[data-children-dec]');
    const childrenIncBtn = form.querySelector<HTMLButtonElement>('[data-children-inc]');
    const childrenValEl = form.querySelector<HTMLElement>('[data-children-val]');
    const childrenAgesEl = form.querySelector<HTMLElement>('[data-children-ages]');

    if (!datesTrigger || !guestsTrigger || !datesPopup || !guestsPopup || !gridEl) return;

    let openKey: 'dates' | 'guests' | null = null;

    const positionPopup = (key: 'dates' | 'guests') => {
      const trigger = key === 'dates' ? datesTrigger : guestsTrigger;
      const popup = key === 'dates' ? datesPopup : guestsPopup;

      popup.style.setProperty('--popup-shift-x', '0px');
      const triggerRect = trigger.getBoundingClientRect();
      const popupRect = popup.getBoundingClientRect();
      const popupH = popupRect.height || 360;

      const isDesktop = window.innerWidth >= 1024;
      let placement: 'down' | 'up';
      if (isDesktop) {
        placement = window.innerHeight - triggerRect.bottom < popupH + 16 ? 'up' : 'down';
      } else {
        placement = triggerRect.top < popupH + 16 ? 'down' : 'up';
      }
      popup.dataset.placement = placement;

      // Clamp horizontally inside viewport >= 12px from edges
      const updatedRect = popup.getBoundingClientRect();
      let shiftX = 0;
      const pad = 12;
      if (updatedRect.left < pad) {
        shiftX = pad - updatedRect.left;
      } else if (updatedRect.right > window.innerWidth - pad) {
        shiftX = window.innerWidth - pad - updatedRect.right;
      }
      popup.style.setProperty('--popup-shift-x', `${Math.round(shiftX)}px`);
    };

    const setPopupOpen = (next: 'dates' | 'guests' | null) => {
      openKey = next;
      const datesOpen = next === 'dates';
      const guestsOpen = next === 'guests';

      datesPopup.hidden = !datesOpen;
      guestsPopup.hidden = !guestsOpen;
      datesTrigger.classList.toggle('is-active', datesOpen);
      guestsTrigger.classList.toggle('is-active', guestsOpen);
      datesTrigger.setAttribute('aria-expanded', String(datesOpen));
      guestsTrigger.setAttribute('aria-expanded', String(guestsOpen));

      if (next) {
        document.body.setAttribute('data-booking-popup-open', next);
        if (next === 'dates') {
          today = propertyToday();
          if (!calState.checkIn) {
            calState.mode = 'checkIn';
          }
          renderCalendar();
        } else {
          renderGuests();
        }
        requestAnimationFrame(() => positionPopup(next));
      } else {
        document.body.removeAttribute('data-booking-popup-open');
        calState.hoverDate = null;
      }
    };

    const syncFieldLabels = () => {
      if (datesValueEl) {
        if (calState.checkIn && calState.checkOut) {
          datesValueEl.textContent = `${formatShortDay(calState.checkIn)} — ${formatShortDay(calState.checkOut)}`;
        } else if (calState.checkIn) {
          datesValueEl.textContent = `${formatShortDay(calState.checkIn)} — …`;
        } else if (calState.checkOut) {
          datesValueEl.textContent = `… — ${formatShortDay(calState.checkOut)}`;
        } else {
          datesValueEl.textContent = datesPlaceholder;
        }
      }

      if (guestsValueEl) {
        guestsValueEl.textContent = formatGuestsSummary(guestsState.adults, guestsState.childrenAges.length);
      }
    };

    const handleDayClick = (clicked: Date) => {
      if (clicked < today) return;

      if (calState.mode === 'checkIn') {
        if (calState.checkOut && clicked >= calState.checkOut) {
          // Overwrite/reset checkOut if new checkIn >= existing checkOut
          calState.checkOut = null;
        }
        calState.checkIn = clicked;
        calState.mode = 'checkOut';
      } else {
        // mode === 'checkOut'
        if (calState.checkIn && clicked <= calState.checkIn) {
          // Clicked date <= checkIn -> becomes new checkIn, stays in checkOut mode
          calState.checkIn = clicked;
          calState.checkOut = null;
          calState.mode = 'checkOut';
        } else {
          calState.checkOut = clicked;
        }
      }

      calState.hoverDate = null;
      syncFieldLabels();
      renderCalendar();
    };

    const renderCalendar = () => {
      if (tabCheckIn) {
        tabCheckIn.classList.toggle('is-active', calState.mode === 'checkIn');
        tabCheckIn.setAttribute('aria-selected', String(calState.mode === 'checkIn'));
        tabCheckIn.textContent = calState.checkIn ? `Заезд · ${formatShortDay(calState.checkIn)}` : 'Заезд';
      }
      if (tabCheckOut) {
        tabCheckOut.classList.toggle('is-active', calState.mode === 'checkOut');
        tabCheckOut.setAttribute('aria-selected', String(calState.mode === 'checkOut'));
        tabCheckOut.textContent = calState.checkOut ? `Выезд · ${formatShortDay(calState.checkOut)}` : 'Выезд';
      }

      if (monthTitleEl) {
        monthTitleEl.textContent = `${MONTHS_NOM[calState.viewMonth]} ${calState.viewYear}`;
      }

      if (prevMonthBtn) {
        const isCurrentMonth =
          calState.viewYear < today.getFullYear() ||
          (calState.viewYear === today.getFullYear() && calState.viewMonth <= today.getMonth());
        prevMonthBtn.disabled = isCurrentMonth;
      }

      if (pillInEl) pillInEl.classList.toggle('is-active', Boolean(calState.checkIn));
      if (pillOutEl) pillOutEl.classList.toggle('is-active', Boolean(calState.checkOut));
      if (textInEl) textInEl.textContent = formatFullRuDate(calState.checkIn);
      if (textOutEl) textOutEl.textContent = formatFullRuDate(calState.checkOut);

      // Compute days grid (Monday = 0 .. Sunday = 6)
      const firstOfMonth = new Date(calState.viewYear, calState.viewMonth, 1);
      const daysInMonth = new Date(calState.viewYear, calState.viewMonth + 1, 0).getDate();
      const startOffset = (firstOfMonth.getDay() + 6) % 7;

      const effectiveEnd =
        calState.checkOut ||
        (calState.checkIn && calState.mode === 'checkOut' && calState.hoverDate && calState.hoverDate > calState.checkIn
          ? calState.hoverDate
          : null);

      gridEl.innerHTML = '';
      for (let i = 0; i < startOffset; i++) {
        const spacer = document.createElement('span');
        spacer.className = 'cal-day-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        gridEl.appendChild(spacer);
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const cellDate = new Date(calState.viewYear, calState.viewMonth, d);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-day';
        btn.textContent = String(d);
        btn.setAttribute('aria-label', formatFullRuDate(cellDate));

        const isPast = cellDate < today;
        const isToday = sameDay(cellDate, today);
        const isStart = sameDay(cellDate, calState.checkIn);
        const isEnd = sameDay(cellDate, calState.checkOut);
        const isSingle = isStart && !calState.checkOut;

        if (isPast) {
          btn.classList.add('is-disabled');
          btn.disabled = true;
        }
        if (isToday) btn.classList.add('is-today');

        if (isSingle) {
          btn.classList.add('is-selected-single');
        } else if (isStart) {
          btn.classList.add('is-selected-start');
        } else if (isEnd) {
          btn.classList.add('is-selected-end');
        } else if (calState.checkIn && effectiveEnd && cellDate > calState.checkIn && cellDate < effectiveEnd) {
          btn.classList.add('is-in-range');
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          handleDayClick(cellDate);
        });

        btn.addEventListener('pointerenter', () => {
          if (!isPast && calState.checkIn && !calState.checkOut && calState.mode === 'checkOut') {
            calState.hoverDate = cellDate;
            updateHoverRangeClasses();
          }
        });

        gridEl.appendChild(btn);
      }
    };

    const updateHoverRangeClasses = () => {
      if (!calState.checkIn || calState.checkOut || !calState.hoverDate) return;
      const buttons = Array.from(gridEl.querySelectorAll<HTMLButtonElement>('.cal-day'));
      buttons.forEach((btn, idx) => {
        const cellDate = new Date(calState.viewYear, calState.viewMonth, idx + 1);
        const inPreview =
          calState.hoverDate! > calState.checkIn! && cellDate > calState.checkIn! && cellDate < calState.hoverDate!;
        btn.classList.toggle('is-in-range', inPreview);
      });
    };

    const renderGuests = () => {
      const childrenCount = guestsState.childrenAges.length;
      const total = guestsState.adults + childrenCount;

      if (adultsValEl) adultsValEl.textContent = String(guestsState.adults);
      if (childrenValEl) childrenValEl.textContent = String(childrenCount);

      if (adultsDecBtn) adultsDecBtn.disabled = guestsState.adults <= limits.minAdults;
      if (adultsIncBtn) {
        adultsIncBtn.disabled = guestsState.adults >= limits.maxAdults || total >= limits.maxTotalGuests;
      }
      if (childrenDecBtn) childrenDecBtn.disabled = childrenCount <= 0;
      if (childrenIncBtn) {
        childrenIncBtn.disabled = childrenCount >= limits.maxChildren || total >= limits.maxTotalGuests;
      }

      if (!childrenAgesEl) return;
      childrenAgesEl.hidden = childrenCount === 0;
      childrenAgesEl.innerHTML = '';

      const chevronSrc = withBase('/assets/icons/chevron-down-dark.svg');

      guestsState.childrenAges.forEach((age, idx) => {
        const isExpanded = guestsState.expandedChildIdx === idx;
        const item = document.createElement('div');
        item.className = `child-age-item${isExpanded ? ' is-expanded' : ''}`;

        const header = document.createElement('button');
        header.type = 'button';
        header.className = 'child-age-header';
        header.setAttribute('aria-expanded', String(isExpanded));
        header.innerHTML = `
          <span class="child-age-label">Возраст ребёнка ${idx + 1}</span>
          <span class="child-age-right">
            <span>${formatChildAge(age)}</span>
            <img src="${chevronSrc}" alt="" width="14" height="14" class="child-age-chevron" aria-hidden="true" />
          </span>
        `;
        header.addEventListener('click', (e) => {
          e.stopPropagation();
          guestsState.expandedChildIdx = isExpanded ? null : idx;
          renderGuests();
          if (openKey === 'guests') requestAnimationFrame(() => positionPopup('guests'));
        });

        item.appendChild(header);

        if (isExpanded) {
          const picker = document.createElement('div');
          picker.className = 'child-age-picker';

          const hint = document.createElement('span');
          hint.className = 'child-age-picker__hint';
          hint.textContent = 'Выберите возраст (лет)';
          picker.appendChild(hint);

          const grid = document.createElement('div');
          grid.className = 'child-age-grid';

          for (let a = 0; a <= (limits.maxChildAge ?? 17); a++) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = `child-age-chip${age === a ? ' is-selected' : ''}`;
            chip.textContent = a === 0 ? '<1' : String(a);
            chip.setAttribute('aria-label', formatChildAge(a));
            chip.addEventListener('click', (e) => {
              e.stopPropagation();
              guestsState.childrenAges[idx] = a;
              guestsState.expandedChildIdx = null;
              renderGuests();
              syncFieldLabels();
              if (openKey === 'guests') requestAnimationFrame(() => positionPopup('guests'));
            });
            grid.appendChild(chip);
          }

          picker.appendChild(grid);
          item.appendChild(picker);
        }

        childrenAgesEl.appendChild(item);
      });
    };

    // Triggers
    datesTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopupOpen(openKey === 'dates' ? null : 'dates');
    });

    guestsTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopupOpen(openKey === 'guests' ? null : 'guests');
    });

    // Calendar mode switch & month nav
    tabCheckIn?.addEventListener('click', (e) => {
      e.stopPropagation();
      calState.mode = 'checkIn';
      renderCalendar();
    });

    tabCheckOut?.addEventListener('click', (e) => {
      e.stopPropagation();
      calState.mode = 'checkOut';
      renderCalendar();
    });

    prevMonthBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (calState.viewMonth === 0) {
        calState.viewMonth = 11;
        calState.viewYear -= 1;
      } else {
        calState.viewMonth -= 1;
      }
      renderCalendar();
    });

    nextMonthBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (calState.viewMonth === 11) {
        calState.viewMonth = 0;
        calState.viewYear += 1;
      } else {
        calState.viewMonth += 1;
      }
      renderCalendar();
    });

    // Guests steppers
    adultsDecBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (guestsState.adults > limits.minAdults) {
        guestsState.adults -= 1;
        renderGuests();
        syncFieldLabels();
      }
    });

    adultsIncBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const total = guestsState.adults + guestsState.childrenAges.length;
      if (guestsState.adults < limits.maxAdults && total < limits.maxTotalGuests) {
        guestsState.adults += 1;
        renderGuests();
        syncFieldLabels();
      }
    });

    childrenDecBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (guestsState.childrenAges.length > 0) {
        guestsState.childrenAges.pop();
        if (
          guestsState.expandedChildIdx !== null &&
          guestsState.expandedChildIdx >= guestsState.childrenAges.length
        ) {
          guestsState.expandedChildIdx = null;
        }
        renderGuests();
        syncFieldLabels();
        if (openKey === 'guests') requestAnimationFrame(() => positionPopup('guests'));
      }
    });

    childrenIncBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const total = guestsState.adults + guestsState.childrenAges.length;
      if (guestsState.childrenAges.length < limits.maxChildren && total < limits.maxTotalGuests) {
        const nextIdx = guestsState.childrenAges.length;
        guestsState.childrenAges.push(null);
        guestsState.expandedChildIdx = nextIdx;
        renderGuests();
        syncFieldLabels();
        if (openKey === 'guests') requestAnimationFrame(() => positionPopup('guests'));
      }
    });

    // Outside pointerdown & Escape close popups while preserving state
    document.addEventListener('pointerdown', (e) => {
      if (!openKey) return;
      const target = e.target as HTMLElement | null;
      if (!target || !form.contains(target)) {
        setPopupOpen(null);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (openKey && e.key === 'Escape') {
        e.preventDefault();
        setPopupOpen(null);
      }
    });

    window.addEventListener('resize', () => {
      if (openKey) positionPopup(openKey);
    });

    // Submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validDates(calState.checkIn, calState.checkOut)) {
        calState.mode = !calState.checkIn || calState.checkIn < propertyToday() ? 'checkIn' : 'checkOut';
        setPopupOpen('dates');
        (calState.mode === 'checkIn' ? tabCheckIn : tabCheckOut)?.focus({ preventScroll: true });
        datesTrigger.classList.add('is-attention');
        window.setTimeout(() => datesTrigger.classList.remove('is-attention'), 900);
        return;
      }
      const missingAge = guestsState.childrenAges.indexOf(null);
      if (missingAge !== -1) {
        guestsState.expandedChildIdx = missingAge;
        setPopupOpen('guests');
        childrenAgesEl?.querySelector<HTMLButtonElement>('.child-age-chip')?.focus();
        return;
      }
      setPopupOpen(null);
      onBookingSearchSubmit({
        checkIn: calState.checkIn,
        checkOut: calState.checkOut,
        adults: guestsState.adults,
        childrenAges: [...guestsState.childrenAges],
      });
    });

    syncFieldLabels();
  });
}
