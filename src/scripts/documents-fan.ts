export function initDocumentsFan(): void {
  const fanContainers = Array.from(document.querySelectorAll<HTMLElement>('[data-documents-fan]'));
  if (!fanContainers.length) return;

  const canHoverDesktop = () =>
    window.innerWidth >= 1024 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  fanContainers.forEach((container) => {
    const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-doc-card]'));
    if (!cards.length) return;

    const clearFocus = () => {
      cards.forEach((card) => {
        card.classList.remove('is-focused', 'is-dimmed');
        card.style.removeProperty('--dim-shift-x');
      });
    };

    const setFocused = (activeIdx: number) => {
      if (!canHoverDesktop()) return;
      cards.forEach((card, idx) => {
        if (idx === activeIdx) {
          card.classList.add('is-focused');
          card.classList.remove('is-dimmed');
          card.style.removeProperty('--dim-shift-x');
        } else {
          card.classList.remove('is-focused');
          card.classList.add('is-dimmed');
          // Gently push neighbors outward to give the focused card clean breathing room
          const shiftPx = idx < activeIdx ? -18 : 18;
          card.style.setProperty('--dim-shift-x', `${shiftPx}px`);
        }
      });
    };

    cards.forEach((card, idx) => {
      card.addEventListener('pointerenter', () => setFocused(idx));
      card.addEventListener('focus', () => setFocused(idx));
      card.addEventListener('blur', () => {
        requestAnimationFrame(() => {
          if (!container.contains(document.activeElement)) {
            clearFocus();
          }
        });
      });
    });

    container.addEventListener('pointerleave', clearFocus);
    window.addEventListener('resize', () => {
      if (!canHoverDesktop()) clearFocus();
    });
  });
}
