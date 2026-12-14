export function initCarousels(): void {
  const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-carousel]'));
  roots.forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-carousel-track]');
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-carousel-card]'));
    const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]'));
    if (!track || !cards.length || !dots.length) return;

    const setActive = (index: number) => {
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', active ? 'true' : 'false');
      });
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        const card = cards[idx];
        if (!card) return;
        card.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
        setActive(idx);
      });
    });

    let rafId = 0;
    const syncClosest = () => {
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      cards.forEach((card, idx) => {
        const cardCenter = card.offsetLeft - track.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - trackCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActive(bestIdx);
    };

    track.addEventListener(
      'scroll',
      () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(syncClosest);
      },
      { passive: true }
    );
  });
}
