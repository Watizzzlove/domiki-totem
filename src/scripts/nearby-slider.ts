export function initNearbySlider(): void {
  const sliders = document.querySelectorAll<HTMLElement>('[data-nearby-slider]');
  sliders.forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-nearby-track]');
    const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-nearby-dot]'));
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-nearby-card]'));
    if (!track || !dots.length || !cards.length) return;

    const setActiveDot = (index: number) => {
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
        track.scrollTo({
          left: card.offsetLeft - track.offsetLeft,
          behavior: 'smooth',
        });
        setActiveDot(idx);
      });
    });

    let rafId = 0;
    track.addEventListener(
      'scroll',
      () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const scrollCenter = track.scrollLeft + track.clientWidth / 2;
          let bestIdx = 0;
          let bestDist = Infinity;
          cards.forEach((card, idx) => {
            const center = card.offsetLeft - track.offsetLeft + card.offsetWidth / 2;
            const dist = Math.abs(center - scrollCenter);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = idx;
            }
          });
          setActiveDot(bestIdx);
        });
      },
      { passive: true }
    );
  });
}
