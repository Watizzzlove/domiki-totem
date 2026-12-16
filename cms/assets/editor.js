// The parent owns the editor. No editor resources are referenced in guest HTML.
export function attachEditor(frame, mode, routes, navigate, edit, icon, docCount) {
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc?.querySelector('main')) return false;
  doc.addEventListener(
    'click',
    (event) => {
      const link = event.target.closest('a[href]');
      if (mode === 'edit') {
        if (event.target.closest('.cms-add-document')) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const target =
          event.target.closest('[data-edit-path]') || event.target.closest('.cms-pencil')?.binding;
        if (target) edit(target.dataset.editType, target.dataset.editPath, target.getBoundingClientRect());
        return;
      }
      const booking = event.target.closest('[data-booking-action]');
      if (booking) {
        const { bnovo } = JSON.parse(doc.querySelector('#totem-runtime-data').textContent).booking;
        const direct = booking.dataset.bookingAction === 'cabin-direct';
        if (!bnovo.enabled && (direct || !doc.querySelector('[data-booking-search]'))) {
          event.preventDefault();
          event.stopImmediatePropagation();
          const page = routes.find((page) => page.template === (direct ? 'information' : 'home'));
          navigate(page, direct ? '#contacts' : '#cabins');
          return;
        }
      }
      if (!link || link.getAttribute('href').startsWith('#')) return;
      const url = new URL(link.href);
      const route = routes.find((page) => page.path === url.pathname);
      if (url.origin === location.origin && route) {
        event.preventDefault();
        event.stopImmediatePropagation();
        navigate(route, url.hash);
      } else {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    },
    true,
  );
  if (mode !== 'edit') return true;

  const style = doc.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./edit.css', import.meta.url).href;
  doc.head.append(style);
  doc.addEventListener('submit', (event) => event.preventDefault(), true);
  doc.querySelectorAll('[data-rule-item]').forEach((item) => {
    item.classList.add('is-open');
    item.querySelector('[data-rule-body]').ariaHidden = 'false';
    item.querySelector('[data-rule-toggle]').ariaExpanded = 'true';
  });
  doc.querySelectorAll('iframe[data-edit-path]').forEach((child) => {
    const box = child.parentElement;
    box.classList.add('cms-embed');
    const badge = child.dataset.editType === 'yandex';
    Object.assign(box.dataset, child.dataset, {
      caption: badge ? 'Яндекс Карты' : child.title + ' · Откройте в режиме просмотра',
    });
    child.removeAttribute('data-edit-path');
    child.tabIndex = -1;
  });
  for (const pin of doc.querySelectorAll('[data-map-group]')) {
    const legend = [...doc.querySelectorAll('[data-map-legend]')].find(
      (item) => item.dataset.mapLegend === pin.dataset.mapGroup,
    );
    if (legend) {
      pin.dataset.editPath = legend.dataset.editPath;
      pin.dataset.editType = 'map';
    }
  }
  const heading = doc.querySelector('#documents .heading-wrapper');
  if (heading) {
    const add = doc.createElement('button');
    add.type = 'button';
    add.className = 'cms-add-document';
    add.append(icon('plus'), docCount < 6 ? 'Добавить документ' : 'Добавлено 6 из 6 документов');
    add.disabled = docCount >= 6;
    add.addEventListener('click', () => edit('documents', null));
    heading.after(add);
  }
  const targets = [...doc.querySelectorAll('[data-edit-path]')];
  for (const target of targets) {
    target.tabIndex = 0;
    target.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target === target) {
        event.preventDefault();
        event.stopPropagation();
        target.click();
      }
    });
  }
  function pencil(label = '') {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'cms-pencil' + (label ? ' media' : '');
    button.hidden = true;
    button.setAttribute('aria-label', label || 'Изменить');
    button.append(icon('pen'), label);
    doc.body.append(button);
    return button;
  }
  const quick = pencil();
  const media = targets
    .filter((el) => ['image', 'gallery'].includes(el.dataset.editType))
    .map((el) => {
      const btn = pencil(el.dataset.editType === 'gallery' ? 'Галерея' : 'Фото');
      btn.binding = el;
      return btn;
    });
  const visible = new Set();
  const observer = new win.IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      const button = media.find((b) => b.binding === target);
      if (isIntersecting) visible.add(button);
      else {
        visible.delete(button);
        button.hidden = true;
      }
    });
    place();
  });
  media.forEach((b) => observer.observe(b.binding));
  function position(button, x, y) {
    button.hidden = false;
    button.style.left =
      Math.max(5, Math.min(doc.documentElement.clientWidth - button.offsetWidth - 6, x)) + 'px';
    button.style.top = Math.max(4, y) + 'px';
  }
  function place() {
    for (const btn of visible) {
      const r = btn.binding.getBoundingClientRect();
      const hero = btn.binding.closest('[class^=hero-]');
      const y = r.top + (hero ? 110 : 16);
      if (y < -40 || y > win.innerHeight || !r.width) btn.hidden = true;
      else position(btn, r.right - 115, y);
    }
  }
  let active, timer;
  function highlight(target) {
    clearTimeout(timer);
    active?.classList.remove('editing-target');
    active = target;
    quick.hidden = true;
    if (!target) return;
    target.classList.add('editing-target');
    if (['image', 'gallery'].includes(target.dataset.editType)) return;
    quick.binding = target;
    const r = target.getBoundingClientRect();
    position(quick, r.right - 28, r.top < 42 ? r.bottom : r.top - 34);
  }
  function hover(event) {
    if (event.target.closest('.cms-pencil')) {
      clearTimeout(timer);
      return;
    }
    const target = event.target.closest('[data-edit-path]');
    if (target) highlight(target);
    else {
      clearTimeout(timer);
      timer = setTimeout(() => highlight(null), 240);
    }
  }
  doc.addEventListener('pointerover', hover);
  doc.addEventListener('focusin', hover);
  let queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    win.requestAnimationFrame(() => {
      queued = false;
      highlight(null);
      place();
    });
  }
  doc.addEventListener('scroll', refresh, true);
  win.addEventListener('resize', refresh);
  doc.fonts.ready.then(place);
  return true;
}
