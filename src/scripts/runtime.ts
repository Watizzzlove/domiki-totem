import type { CabinCategory, SiteContent } from '../lib/content';

let cachedRuntime: SiteContent | null = null;

export function getRuntimeContent(): SiteContent | null {
  if (cachedRuntime) return cachedRuntime;
  const el = document.getElementById('totem-runtime-data');
  if (!el?.textContent) return null;
  try {
    cachedRuntime = JSON.parse(el.textContent) as SiteContent;
    return cachedRuntime;
  } catch {
    return null;
  }
}

export function findCabinById(cabinId: string | null | undefined): CabinCategory | null {
  if (!cabinId) return null;
  const data = getRuntimeContent();
  return data?.cabins.find((c) => c.id === cabinId) ?? null;
}

export function formatRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(amount)) + ' ₽';
}

export function pluralizeRu(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export interface BookingRequestDetail {
  cabinId?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
}

export function dispatchBookingOpen(detail: BookingRequestDetail = {}): void {
  window.dispatchEvent(new CustomEvent<BookingRequestDetail>('totem:open-booking', { detail }));
}

export function dispatchCabinModalOpen(cabinId: string): void {
  window.dispatchEvent(new CustomEvent<{ cabinId: string }>('totem:open-cabin', { detail: { cabinId } }));
}

export function dispatchLegalModalOpen(tab: 'docs' | 'privacy'): void {
  window.dispatchEvent(new CustomEvent<{ tab: 'docs' | 'privacy' }>('totem:open-legal', { detail: { tab } }));
}

export function focusFirstInteractive(container: HTMLElement): void {
  const focusable = container.querySelector<HTMLElement>(
    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  focusable?.focus();
}

export function trapFocusInModal(container: HTMLElement, event: KeyboardEvent): void {
  if (event.key !== 'Tab') return;
  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);

  if (!nodes.length) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
