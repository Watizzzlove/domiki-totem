export function initAccordion(): void {
  const accordions = document.querySelectorAll<HTMLElement>('[data-rules-accordion]');
  accordions.forEach((root) => {
    const items = root.querySelectorAll<HTMLElement>('[data-rule-item]');
    items.forEach((item) => {
      const btn = item.querySelector<HTMLButtonElement>('[data-rule-toggle]');
      const body = item.querySelector<HTMLElement>('[data-rule-body]');
      if (!btn || !body) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        const nextState = !isOpen;
        item.classList.toggle('is-open', nextState);
        btn.setAttribute('aria-expanded', String(nextState));
        body.setAttribute('aria-hidden', String(!nextState));
      });
    });
  });
}
