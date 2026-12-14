export function initPhotoSliders(): void {
  const sliders = Array.from(document.querySelectorAll<HTMLElement>('[data-photo-slider]'));
  sliders.forEach((slider) => {
    const track = slider.querySelector<HTMLElement>('[data-photo-track]');
    const slides = Array.from(slider.querySelectorAll<HTMLElement>('[data-photo-slide]'));
    const prevBtn = slider.querySelector<HTMLButtonElement>('[data-photo-prev]');
    const nextBtn = slider.querySelector<HTMLButtonElement>('[data-photo-next]');
    const counter = slider.querySelector<HTMLElement>('[data-photo-counter]');
    if (!track || slides.length <= 1) return;

    let currentIdx = 0;

    const syncUI = (idx: number) => {
      currentIdx = Math.max(0, Math.min(slides.length - 1, idx));
      if (counter) counter.textContent = `${currentIdx + 1} / ${slides.length}`;
      if (prevBtn) prevBtn.disabled = currentIdx === 0;
      if (nextBtn) nextBtn.disabled = currentIdx === slides.length - 1;
    };

    const goTo = (idx: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, idx));
      track.scrollTo({ left: clamped * track.clientWidth, behavior: 'smooth' });
      syncUI(clamped);
    };

    prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      goTo(currentIdx - 1);
    });

    nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      goTo(currentIdx + 1);
    });

    let rafId = 0;
    track.addEventListener(
      'scroll',
      () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const w = track.clientWidth || 1;
          syncUI(Math.round(track.scrollLeft / w));
        });
      },
      { passive: true }
    );

    syncUI(0);
  });
}
