import { attachEditor } from './editor.js';
import { keep, recover, forget } from './recovery.js';

const $ = (selector) => document.querySelector(selector);
const frame = $('#site'),
  dialog = $('#dialog'),
  fields = $('#fields'),
  form = $('#form');
const narrow = matchMedia('(max-width:980px)');
const panel = new URL('./', location.href);
const timeout = Number($('meta[name=idle-timeout]').content);
const expiredMessage = 'Сессия истекла. Войдите снова';
let leaving = false, probing = false, idleTimer, editor, restored;
const icons = {
  panel: 'M3 5h18v14H3z M9 5v14',
  menu: 'M3 5h18M3 12h18M3 19h18',
  pen: 'M4 16 16.7 3.3a2.1 2.1 0 0 1 3 3L7 19l-4 1z M14.5 5.5l4 4',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  external: 'M14 4h6v6M20 4l-10 10M10 5H4v15h15v-6',
  logout: 'M10 3H4v18h6M9 12h12l-5-5M21 12l-5 5',
  home: 'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  territory: 'M8 3 2 15h12zM8 15v6M15 5l7 13h-9M17 18v3',
  information: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7.5v.5',
  cabin: 'M2 12 12 3l10 9M5 10v11h14V10M8 14h8M8 17h8',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  gear: 'M4 6h4m4 0h8M4 17h9m4 0h3M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15h3',
  files: 'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h5',
  code: 'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
  history: 'M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l3 2',
  desktop: 'M2 4h20v13H2zM12 17v4M8 21h8',
  tablet: 'M5 2h14v20H5zM11 19h2',
  mobile: 'M7 2h10v20H7zM11 19h2',
  check: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  x: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 4v16M4 12h16',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', icons[name]);
  for (const [k, v] of Object.entries({
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.7',
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  }))
    path.setAttribute(k, v);
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-icon]').forEach((item) => item.prepend(icon(item.dataset.icon)));
function el(tag, text = '', cls = '') {
  const element = document.createElement(tag);
  element.className = cls;
  element.textContent = text;
  return element;
}
function button(label, fn, glyph, cls = '') {
  const b = el('button', label, cls);
  b.type = 'button';
  b.onclick = fn;
  if (glyph) b.prepend(icon(glyph));
  return b;
}
function tool(title, glyph, action, disabled = false) {
  const b = button('', action, glyph);
  b.title = b.ariaLabel = title;
  b.disabled = disabled;
  return b;
}
const get = (obj, path) => path.split('.').reduce((value, k) => value[k], obj);
function set(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((v, k) => v[k], obj)[last] = value;
}
const names = { home: 'Главная', territory: 'Территория', information: 'Информация' };
const pageName = (page) => (page.id ? 'Домик ' + page.id.split('-')[1] + ' м²' : names[page.template]);
let state,
  route,
  pending,
  mode = 'edit',
  width = 0,
  scale = 1,
  locked = false;
let toastTimer;
function notify(msg) {
  clearTimeout(toastTimer);
  $('#toast').textContent = msg;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => ($('#toast').hidden = true), 3800);
}
function report(error) {
  if (leaving || error.message === expiredMessage) return;
  if (dialog.open) {
    $('#error').hidden = false;
    $('#error').textContent = error.message;
  } else notify(error.message);
}
async function expired() {
  if (leaving) return;
  leaving = true;
  clearTimeout(idleTimer);
  const changes = dialog.open && pending ? differences(state.draft, pending) : [];
  const login = new URL('?expired=1', panel);
  if (changes.length) {
    try {
      form.inert = true;
      await keep({ changes, editor, page: route.path });
    } catch {
      // Do not navigate away from the only copy when storage is disabled/full.
      form.inert = false;
      leaving = false;
      const link = el('a', 'Войти в другой вкладке');
      link.href = login.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      $('#error').hidden = false;
      $('#error').replaceChildren(expiredMessage + '. Хранилище браузера недоступно. Скопируйте правки перед обновлением страницы. ', link);
      return;
    }
  }
  document.body.inert = true;
  document.body.classList.add('leaving');
  setTimeout(() => location.replace(login.href), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160);
}
function scheduleProbe(seconds) {
  clearTimeout(idleTimer);
  if (!leaving) idleTimer = setTimeout(probe, Math.max(1, seconds) * 1000);
}
async function probe() {
  if (leaving || probing) return;
  probing = true;
  try {
    const { remaining } = await request('session');
    scheduleProbe(remaining);
  } catch {
    if (!leaving) scheduleProbe(30);
  } finally {
    probing = false;
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state) probe();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) probe();
});
function checkMedia(event) {
  const url = event.target.currentSrc || event.target.src;
  if (typeof url === 'string' && url.startsWith(panel.href)) probe();
}
document.addEventListener('error', checkMedia, true);
async function request(action, payload) {
  const multipart = payload instanceof FormData;
  const response = await fetch(
    new URL(action, panel),
    payload === undefined
      ? {}
      : {
          method: 'POST',
          headers: {
            'X-CSRF-Token': $('meta[name=csrf]').content,
            ...(multipart ? {} : { 'Content-Type': 'application/json' }),
          },
          body: multipart ? payload : JSON.stringify(payload),
        },
  );
  if (response.status === 401 || response.status === 403) {
    await expired();
    throw Error(expiredMessage);
  }
  if (action !== 'session' && response.ok) scheduleProbe(timeout);
  if (!response.headers.get('Content-Type')?.includes('application/json'))
    throw Error('Редактор временно недоступен. Повторите попытку.');
  const result = await response.json();
  if (response.status === 422 && result.error?.startsWith('{')) {
    const key = Object.keys(JSON.parse(result.error))[0].replace(/^\//, '').replaceAll('/', '.');
    const el = form.elements.namedItem(key);
    const label = el?.closest('label')?.firstChild?.textContent;
    if (el)
      requestAnimationFrame(() => {
        el.scrollIntoView({ block: 'center' });
        el.focus();
      });
    throw Error('Проверьте поле «' + (label || key) + '». Уточните формат или сократите текст.');
  }
  if (!response.ok) throw Error(result.error || 'Не удалось сохранить данные.');
  return result;
}
async function busy(task) {
  if (locked) return;
  locked = true;
  $('#error').hidden = true;
  $('#apply').disabled = true;
  $('#fields').inert = true;
  try {
    await task();
  } catch (error) {
    report(error);
  } finally {
    locked = false;
    $('#apply').disabled = !!fields.querySelector('[data-needs-pdf]');
    $('#fields').inert = false;
  }
}
function drawer(show) {
  document.body.classList.toggle('folded', !show);
  $('#toggle').ariaExpanded = String(show);
  $('#toggle').replaceChildren(icon(narrow.matches ? (show ? 'x' : 'menu') : 'panel'));
  $('#shade').hidden = !show || !narrow.matches;
  $('#stage').inert = show && narrow.matches;
}
function hideMobile() {
  if (narrow.matches) drawer(false);
}
narrow.onchange = () => drawer(!narrow.matches);
$('#toggle').onclick = () => drawer(document.body.classList.contains('folded'));
$('#shade').onclick = hideMobile;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open) hideMobile();
});
drawer(!narrow.matches);
new ResizeObserver(resize).observe($('#stage'));
function resize() {
  const stage = $('#stage');
  const style = getComputedStyle(stage);
  const available = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const viewport = width || available;
  scale = Math.min(1, available / viewport);
  frame.style.width = viewport + 'px';
  frame.style.height = $('#canvas').clientHeight / scale + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  $('#canvas').style.width = viewport * scale + 'px';
}
function navigate(page, hash = '', keep = false, reveal = '') {
  const scroll = keep && frame.contentDocument ? frame.contentWindow.scrollY : 0;
  route = page;
  hideMobile();
  document.querySelectorAll('#pages button').forEach((item) => {
    if (item.dataset.path === route.path) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  if (route.id) $('#pages details').open = true;
  frame.onload = () => {
    const current = frame.contentDocument?.location;
    const status = frame.contentDocument?.defaultView?.performance.getEntriesByType('navigation')[0]?.responseStatus;
    if (status === 401 || status === 403 || frame.contentDocument?.querySelector('meta[name="session-expired"]'))
      return expired();
    frame.contentDocument?.addEventListener('error', checkMedia, true);
    const fallback = state.routes.find((r) => r.path === current?.pathname);
    if (fallback) return navigate(fallback, current.hash);
    if (
      !attachEditor(
        frame,
        mode,
        state.routes,
        navigate,
        edit,
        icon,
        state.draft.informationPage.documents.length,
      )
    ) {
      report(Error('Не удалось показать страницу. Обновите редактор.'));
      return;
    }
    const doc = frame.contentDocument;
    const restore = () => {
      if (hash) doc.getElementById(hash.slice(1))?.scrollIntoView();
      else frame.contentWindow.scrollTo(0, scroll);
      if (reveal) doc.querySelector(reveal)?.scrollIntoView({ block: 'nearest', inline: 'center' });
    };
    restore();
    doc.fonts.ready.then(restore);
  };
  const query = new URLSearchParams({ path: page.path, mode, revision: state.draft.revision });
  frame.contentWindow.location.replace(new URL('preview?' + query, panel).href);
}
function sidebar() {
  const group = el('details'),
    summary = el('summary', 'Домики');
  summary.prepend(icon('cabin'));
  summary.append(icon('down'));
  group.append(summary);
  group.open = true;
  for (const page of state.routes
    .slice()
    .sort((a, b) => (a.id && b.id ? a.id.localeCompare(b.id, 'ru', { numeric: true }) : 0))) {
    const b = button(pageName(page), () => navigate(page), 'id' in page ? null : page.template);
    b.dataset.path = page.path;
    (page.id ? group : $('#pages')).append(b);
  }
  $('#pages').append(group);
}
function choose(group, fn) {
  const buttons = document.querySelectorAll(group + ' button');
  for (const b of buttons)
    b.onclick = () => {
      if (!state) return;
      buttons.forEach((other) => (other.ariaPressed = String(other === b)));
      fn(b.dataset);
    };
}
choose('#modes', (data) => {
  mode = data.mode;
  navigate(route, '', true);
});
choose('#devices', (data) => {
  width = Number(data.width);
  hideMobile();
  resize();
});
function differences(before, after, path = '') {
  if (JSON.stringify(before) === JSON.stringify(after) || path === 'revision') return [];
  if (
    path &&
    ((Array.isArray(after) && (path.endsWith('.photos') || path.endsWith('.documents'))) ||
      after?.assetId ||
      after === null || typeof after !== 'object')
  ) {
    return [{ path, before, after }];
  }
  return Object.keys(after).flatMap((k) => differences(before?.[k], after[k], path ? path + '.' + k : k));
}
let changes = [];
function refresh(result) {
  state = result;
  changes = state.published ? differences(state.published, state.draft) : [];
  $('#publish b').textContent = changes.length;
  $('#publish').disabled = !!state.published && !changes.length;
  $('#changes span').textContent = changes.length
    ? 'Черновик сохранён'
    : state.published
      ? 'Опубликовано'
      : 'Первая публикация';
  $('.utilities a').hidden = !state.published;
}
async function commit(action, data, message, reveal = '') {
  const result = await request(action, data);
  refresh(result);
  dialog.close();
  if (action !== 'publish') navigate(route, '', true, reveal);
  notify(message);
}
function open(title, save, apply = 'Применить', cls = '') {
  pending = restored ?? structuredClone(state.draft);
  restored = null;
  dialog.className = cls;
  dialog.removeAttribute('style');
  form.removeAttribute('style');
  fields.replaceChildren();
  $('#modalTitle').textContent = title;
  $('#error').hidden = true;
  $('#apply').textContent = apply;
  $('#apply').hidden = !apply;
  $('#apply').disabled = false;
  $('#cancel').textContent = apply ? 'Отмена' : 'Закрыть';
  form.onsubmit = (event) => {
    event.preventDefault();
    if (apply && !$('#apply').disabled)
      busy(
        save ||
          (async () => {
            if (!differences(state.draft, pending).length) return dialog.close();
            await commit('save', pending, 'Черновик сохранён');
          }),
      );
  };
  if (!dialog.open) dialog.showModal();
  fields.scrollTop = 0;
}
function cancel() {
  if (!locked && (!differences(state.draft, pending).length || confirm('Закрыть без сохранения правок?')))
    dialog.close();
}
$('#close').onclick = $('#cancel').onclick = cancel;
dialog.addEventListener('close', () => {
  if (!leaving) forget();
});
dialog.oncancel = (event) => {
  event.preventDefault();
  cancel();
};
window.addEventListener('beforeunload', (event) => {
  if (!leaving && dialog.open && differences(state.draft, pending).length) event.preventDefault();
});
function input(container, label, path, options = {}) {
  const value = get(pending, path) ?? NaN;
  const box = el('label', label);
  const multiline = options.rows || (typeof value === 'string' && value.length > 72);
  const tag = options.choices ? 'select' : multiline ? 'textarea' : 'input';
  const item = el(tag);
  item.name = path;
  if (options.choices) {
    for (const [key, name] of Object.entries(options.choices)) item.add(new Option(name, key));
  } else if (multiline) item.rows = options.rows || 3;
  else item.type = options.type || { boolean: 'checkbox', number: 'number' }[typeof value] || 'text';
  if (typeof value === 'boolean') {
    item.checked = value;
    box.prepend(item);
  } else {
    item.value = value;
    item.required = !options.optional;
    if (typeof value === 'number') {
      item.min = options.min ?? 1;
      item.max = options.max ?? 9999999;
    }
    box.append(item);
  }
  item.oninput = () => {
    const v =
      typeof value === 'boolean' ? item.checked : typeof value === 'number' ? item.valueAsNumber : item.value;
    set(pending, path, v);
  };
  container.append(box);
  return item;
}
function group(heading, root, mapping) {
  if (heading) fields.append(el('h3', heading));
  for (const [key, data] of Object.entries(mapping)) {
    const [label, opts] = Array.isArray(data) ? data : [data];
    input(fields, label, root + '.' + key, opts);
  }
}
function lines(path, label) {
  const value = get(pending, path);
  if (Array.isArray(value)) value.forEach((_, i) => input(fields, label + ' · ' + (i + 1), path + '.' + i));
  else input(fields, label, path);
}

function uploadButton(label, accept, many, onFiles, cls = 'drop') {
  const picker = el('input');
  picker.type = 'file';
  picker.accept = accept;
  picker.multiple = many;
  picker.hidden = true;
  const choose = button(label, () => picker.click(), 'plus', cls);
  const wrapper = el('div');
  wrapper.append(choose, picker);
  const handle = (files) =>
    busy(async () => {
      const label = $('#apply').textContent;
      $('#apply').textContent = 'Загрузка…';
      try {
        await onFiles([...files]);
      } finally {
        picker.value = '';
        $('#apply').textContent = label;
      }
    });
  picker.onchange = () => handle(picker.files);
  wrapper.ondragover = (e) => {
    e.preventDefault();
    choose.classList.add('over');
  };
  wrapper.ondragleave = () => choose.classList.remove('over');
  wrapper.ondrop = (e) => {
    e.preventDefault();
    choose.classList.remove('over');
    if (e.dataTransfer.files.length) handle(e.dataTransfer.files);
  };
  return wrapper;
}
async function upload(file, role) {
  if (file.size > 20 * 1024 * 1024) throw Error('Размер файла превышает 20 МБ.');
  const payload = new FormData();
  payload.append('file', file);
  payload.append('role', role);
  return (await request('upload', payload)).id;
}
function move(items, from, to) {
  const [item] = items.splice(from, 1);
  items.splice(to, 0, item);
}
function reorder(row, list, idx, draw, canRemove = true) {
  function shift(to) {
    move(list, idx, to);
    draw();
  }
  row.append(
    tool('Переместить выше', 'up', () => shift(idx - 1), idx === 0),
    tool('Переместить ниже', 'down', () => shift(idx + 1), idx === list.length - 1),
  );
  if (canRemove)
    row.append(
      tool('Удалить', 'trash', () => {
        list.splice(idx, 1);
        draw();
      }),
    );
}
function imageUrl(id) {
  return state.images[id] || './thumb/' + id;
}
const formats = 'image/jpeg,image/png,image/webp';
function gallery(path, multiple) {
  open(multiple ? 'Галерея фотографий' : 'Изображение', null, 'Применить', 'wide');
  const source = get(pending, path);
  const twoSizes = path === 'cultureAndRules.backgroundImage';
  const items = multiple
    ? source
    : twoSizes
      ? [source, pending.cultureAndRules.backgroundImageMobile]
      : [source];
  const grid = el('div', '', 'grid');
  const role = multiple ? 'gallery' : /hero|backgroundImage|illustration/i.test(path) ? 'hero' : 'card';
  fields.append(el('p', 'JPEG, PNG или WebP до 20 МБ и 24 Мп. Фотографии автоматически сохраняются в WebP.'));
  if (multiple) {
    fields.append(
      uploadButton('Добавить фотографии', formats, true, async (files) => {
        if (items.length + files.length > 50) throw Error('До 50 фотографий в галерее.');
        for (const [i, file] of files.entries()) {
          $('#apply').textContent = 'Обработка ' + (i + 1) + ' из ' + files.length;
          items.push({ id: crypto.randomUUID(), assetId: await upload(file, role), alt: '' });
          draw();
        }
      }),
    );
    input(fields, 'Текст для пустой галереи', path.replace(/photos$/, 'emptyPhotoText'));
  }
  fields.append(grid);
  function draw() {
    grid.replaceChildren();
    if (!items.length) grid.append(el('p', 'Галерея пуста. На сайте появится текст заглушки.'));
    items.forEach((item, idx) => {
      const current = multiple ? path + '.' + idx : path + (idx ? 'Mobile' : '');
      const card = el('div', '', 'photo box');
      const img = el('img');
      img.alt = item.alt;
      img.src = imageUrl(item.assetId);
      const row = el('div', '', 'row');
      row.append(
        el('strong', multiple ? 'Кадр ' + (idx + 1) : twoSizes ? (idx ? 'Телефон' : 'Компьютер') : 'Фото'),
      );
      if (multiple) {
        reorder(row, items, idx, draw);
        img.draggable = true;
        img.ondragstart = (e) => {
          e.dataTransfer.setData('text/plain', String(idx));
          card.classList.add('drag');
        };
        img.ondragend = () => card.classList.remove('drag');
        card.ondragover = (e) => e.preventDefault();
        card.ondrop = (e) => {
          e.preventDefault();
          const from = e.dataTransfer.getData('text/plain');
          if (/^\d+$/.test(from) && items[from]) {
            move(items, Number(from), idx);
            draw();
          }
        };
      }
      card.append(row, img);
      input(card, 'Описание фото (alt)', current + '.alt', { rows: 2 });
      card.append(
        uploadButton(
          'Заменить фото',
          formats,
          false,
          async ([file]) => {
            item.assetId = await upload(file, role);
            draw();
          },
          'outline',
        ),
      );
      grid.append(card);
    });
  }
  draw();
}

function documentCard(path) {
  const adding = !path;
  open(adding ? 'Новый документ' : 'Карточка документа', async () => {
    if (!differences(state.draft, pending).length) return dialog.close();
    const index = Math.min(i, docs.length - 1);
    await commit('save', pending, 'Черновик сохранён', '[data-doc-index="' + index + '"]');
  });
  const docs = pending.informationPage.documents;
  let i = adding ? docs.length : Number(path.split('.').at(-1));
  if (adding) {
    $('#apply').disabled = true;
    fields.append(
      el('p', 'Выберите PDF до 20 МБ. Затем добавьте название и обложку карточки.'),
      uploadButton('Выбрать PDF', 'application/pdf', false, async ([file]) => {
        const title = file.name.replace(/\.pdf$/i, '') || 'Новый документ';
        docs.push({
          id: crypto.randomUUID(),
          pdfId: await upload(file, 'pdf'),
          title,
          meta: 'PDF',
          pagesLabel: 'PDF',
          previewImage: { assetId: state.documentCover, alt: title },
        });
        draw();
      }),
    );
    fields.firstElementChild.dataset.needsPdf = '';
  } else draw();

  function draw() {
    const doc = docs[i],
      root = 'informationPage.documents.' + i;
    editor.path = root;
    const policy = doc.id === 'privacy-policy';
    fields.replaceChildren();
    const row = el('div', '', 'row');
    function shift(to) {
      move(docs, i, to);
      i = to;
      draw();
    }
    row.append(
      el('strong', 'Позиция ' + (i + 1) + ' из ' + docs.length),
      tool('Переместить влево', 'left', () => shift(i - 1), i === 0),
      tool('Переместить вправо', 'right', () => shift(i + 1), i === docs.length - 1),
    );
    fields.append(row);
    const link = el('a', 'Открыть PDF');
    link.href = './pdf/' + doc.pdfId;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const actions = el('div', '', 'row');
    actions.append(
      link,
      uploadButton(
        'Заменить PDF',
        'application/pdf',
        false,
        async ([file]) => {
          doc.pdfId = await upload(file, 'pdf');
          link.href = './pdf/' + doc.pdfId;
          link.textContent = 'Открыть новый PDF';
        },
        'outline',
      ),
    );
    fields.append(actions);
    if (policy)
      fields.append(el('small', 'Политика обязательна. Ссылка в подвале обновится вместе с файлом.'));
    input(fields, 'Название', root + '.title', { rows: 2 });
    const details = el('div', '', 'grid');
    input(details, 'Редакция и формат', root + '.meta');
    input(details, 'Количество листов', root + '.pagesLabel');
    fields.append(details);
    const preview = el('div', '', 'row');
    const img = el('img');
    img.src = imageUrl(doc.previewImage.assetId);
    img.alt = '';
    img.width = 66;
    preview.append(
      img,
      uploadButton(
        'Заменить обложку',
        formats,
        false,
        async ([file]) => {
          doc.previewImage.assetId = await upload(file, 'card');
          img.src = imageUrl(doc.previewImage.assetId);
        },
        'outline',
      ),
    );
    fields.append(preview);
    input(fields, 'Описание обложки (alt)', root + '.previewImage.alt');
    if (!policy && !adding) {
      fields.append(
        button(
          'Удалить карточку',
          () => {
            if (!confirm('Убрать «' + doc.title + '» из черновика?')) return;
            docs.splice(i, 1);
            editor.removal = true;
            fields.replaceChildren(
              el(
                'p',
                'Карточка будет удалена из черновика после применения. На сайте она останется до публикации.',
              ),
            );
            $('#apply').textContent = 'Убрать из черновика';
          },
          'trash',
          'danger',
        ),
      );
    }
  }
}

// Decode icon formats in the browser. The server only receives raster pixels.
async function iconUpload(file) {
  if (!/\.(ico|svg)$/i.test(file.name)) return file;
  if (file.size > 2 * 1024 * 1024) throw Error('Размер иконки ICO или SVG должен быть до 2 МБ.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = 192;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    const scale = side / Math.max(img.naturalWidth, img.naturalHeight);
    const w = img.naturalWidth * scale,
      h = img.naturalHeight * scale;
    canvas.getContext('2d').drawImage(img, (side - w) / 2, (side - h) / 2, w, h);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw Error();
    return new File([png], 'favicon.png', { type: 'image/png' });
  } catch {
    throw Error('Не удалось прочитать иконку. Загрузите квадратный PNG.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

function seo() {
  const root = route.id ? 'cabins.' + route.id : route.template + 'Page';
  const h1 =
    root + (route.id ? '.title' : route.template === 'information' ? '.contactsHeading' : '.hero.titleLines');
  open('SEO · ' + pageName(route), null, 'Применить', 'seo-dialog');
  const page = get(pending, root);
  const site = pending.site;
  const domain = new URL(state.origin).hostname;
  const canonical = domain + route.path;
  const price = route.id
    ? page.priceFromRub
    : Math.min(...Object.values(pending.cabins).map((c) => c.priceFromRub));
  const formatted = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  const format = (text) =>
    route.id || route.path === '/' ? text.replaceAll(route.id ? '[price]' : '[minPrice]', formatted) : text;
  const tabs = el('div', '', 'segment seo-tabs');
  const panels = el('div', '', 'seo-panels');
  const controls = el('section', '', 'seo-controls');
  const sample = el('section', '', 'seo-sample');
  panels.append(controls, sample);
  fields.append(tabs, panels);
  const searchTab = button('Поиск и вкладка', () => draw(false), 'search');
  const socialTab = button('Социальные сети', () => draw(true), 'external');
  tabs.append(searchTab, socialTab);
  const brandUrl = (role, id) => './brand/' + role + '/' + id;
  function draw(social) {
    if (!form.reportValidity()) return;
    fields.scrollTop = 0;
    searchTab.ariaPressed = String(!social);
    socialTab.ariaPressed = String(social);
    editor.social = social;
    controls.replaceChildren();
    sample.replaceChildren(el('h3', social ? 'Ссылка в сообщении' : 'Вкладка браузера'));
    const path = root + '.seo.';
    const title = input(
      controls,
      social ? 'Заголовок ссылки' : 'Заголовок (title)',
      path + (social ? 'ogTitle' : 'title'),
      { rows: 2 },
    );
    const description = input(
      controls,
      social ? 'Описание ссылки' : 'Описание (description)',
      path + (social ? 'ogDescription' : 'description'),
      { rows: 3 },
    );
    title.maxLength = 250;
    description.maxLength = 3000;
    if (route.id || route.path === '/')
      controls.append(
        el('small', (route.id ? '[price] — цена домика' : '[minPrice] — минимальная цена') + ' в рублях.'),
      );
    const asset = el('div', '', 'box seo-file');
    const row = el('div', '', 'row');
    const thumb = el('img');
    thumb.alt = '';
    const role = social ? 'share' : 'favicon';
    const owner = social ? page.seo : site;
    const key = social ? 'shareImageId' : 'faviconId';
    const fallback = social
      ? imageUrl((route.id ? page.heroImage : pending.homePage.hero.backgroundImage).assetId)
      : '/assets/brand/logo-dark.svg';
    const reset = button('Сбросить', () => {
      owner[key] = '';
      refreshImage(true);
    });
    const uploadControl = uploadButton(
      social ? 'Загрузить обложку' : 'Загрузить фавикон',
      social ? formats : formats + ',.ico,.svg',
      false,
      async ([file]) => {
        owner[key] = await upload(social ? file : await iconUpload(file), role);
        refreshImage(true);
      },
      'outline',
    );
    row.append(thumb, uploadControl, reset);
    const hint = el('small');
    asset.append(el('strong', social ? 'Обложка этой страницы' : 'Фавикон всего сайта'), row, hint);
    controls.append(asset);
    if (!social) {
      const current = get(pending, h1);
      const group = el('div', '', 'seo-h1');
      (Array.isArray(current) ? current : [current]).forEach((_, i) =>
        input(
          group,
          Array.isArray(current) ? 'Заголовок H1 · ' + (i + 1) : 'Заголовок H1',
          h1 + (Array.isArray(current) ? '.' + i : ''),
        ),
      );
      controls.append(group);
    }
    const previewTitle = el('strong', '', 'snippet-title');
    const previewDescription = el('p', '', 'snippet-copy');
    const previewImage = el('img');
    const tabImage = el('img');
    const tabTitle = el('span');
    previewImage.alt = tabImage.alt = '';
    if (social) {
      const card = el('div', '', 'shared-card');
      const body = el('div');
      body.append(el('small', domain), previewTitle, previewDescription);
      card.append(previewImage, body);
      sample.append(card);
    } else {
      const tab = el('div', '', 'tab-sample');
      tab.append(tabImage, tabTitle, icon('x'));
      const search = el('div', '', 'search-sample');
      const source = el('div', '', 'search-source');
      const address = el('div');
      address.append(el('strong', site.brand), el('small', canonical));
      source.append(previewImage, address);
      search.append(source, previewTitle, previewDescription);
      sample.append(tab, el('h3', 'Поисковая выдача'), search);
    }
    sample.append(
      el(
        'small',
        social
          ? 'Пример карточки Open Graph. Сервисы могут обрезать фото и сохранять старое превью в кеше.'
          : 'Пример сниппета. Поисковик может изменить текст под запрос или выбрать другую иконку.',
      ),
    );
    function refreshImage(reveal = false) {
      if (reveal && matchMedia('(max-width:720px)').matches) fields.scrollTop = 0;
      const src = owner[key] ? brandUrl(role, owner[key]) : fallback;
      previewImage.src = thumb.src = src;
      if (!social) tabImage.src = src;
      reset.hidden = !owner[key];
      hint.textContent = social
        ? (owner[key]
            ? 'Обложка сохранится в JPEG 1200 × 630.'
            : 'Сейчас используется фото ' + (route.id ? 'домика.' : 'главной страницы.')) +
          ' PNG, JPEG или WebP. Кадрирование по центру.'
        : 'Одна иконка для семи страниц. PNG, JPEG, WebP, ICO или SVG. На сайте — квадратный PNG 192 × 192 после загрузки.';
    }
    function refreshText() {
      tabTitle.textContent = previewTitle.textContent = format(title.value);
      previewDescription.textContent = format(description.value);
    }
    title.addEventListener('input', refreshText);
    description.addEventListener('input', refreshText);
    refreshImage();
    refreshText();
  }
  draw(!!editor.social);
}
function baseSettings() {
  open('Настройки базы');
  group('Контакты', 'site', {
    brand: 'Название',
    phoneDisplay: 'Телефон',
    email: ['Электронная почта', { type: 'email' }],
    addressShort: 'Краткий адрес',
    addressFull: 'Полный адрес',
    responseTimeHint: 'Скорость ответа',
    adminHours: 'Часы работы администратора',
    checkInOutHours: 'Заезд и выезд на странице контактов',
    workingHoursFooter: 'Часы работы в подвале',
    receptionShort: 'Часы работы в мобильном меню',
    checkIn: ['Заезд в данных поисковиков', { type: 'time' }],
    checkOut: ['Выезд в данных поисковиков', { type: 'time' }],
    petsAllowed: 'Можно с животными (для поисковиков)',
  });
  group('Мессенджеры', 'site.messengers', {
    telegramUrl: ['Telegram · https://t.me/', { optional: true }],
    whatsappUrl: ['WhatsApp · https://wa.me/', { optional: true }],
  });
  group('Яндекс Карты', 'site.yandex', {
    mapsPlaceUrl: 'Ссылка на организацию',
    mapEmbedUrl: 'Адрес виджета карты',
    reviewsEmbedUrl: 'Адрес виджета отзывов',
  });
  fields.append(
    el(
      'small',
      'Рейтинг обновляется в бейдже Яндекса по ID из адреса виджета отзывов. Число отзывов и оценок видно на странице «Информация».',
    ),
  );
  group('Организация', 'site.legal', {
    owner: 'Владелец',
    inn: 'ИНН',
    copyright: 'Авторское право',
    studioCredit: 'Разработчик',
    privacyPolicyLabel: 'Ссылка на политику',
  });
  group('Навигация', 'site', {
    brandLocationTag: 'Подпись в мобильном меню',
    ...Object.fromEntries(
      pending.site.navigation.map((_, i) => ['navigation.' + i + '.label', 'Пункт ' + (i + 1)]),
    ),
  });
}
function booking() {
  open('Бронирование Bnovo');
  fields.append(
    el('p', 'Календарь сайта передаёт даты и гостей в Bnovo. Стоимость «от» меняется на карточках вручную.'),
  );
  group('Модуль', 'booking.bnovo', {
    enabled: 'Включить переход в Bnovo',
    bookingBaseUrl: ['Базовый адрес Bnovo (HTTPS, без пути и параметров)', { type: 'url', optional: true }],
    uid: ['UID модуля (UUID)', { optional: true }],
    lang: ['Язык', { choices: { ru: 'Русский', en: 'Английский' } }],
    openInNewTab: 'Открывать в новой вкладке',
  });
  fields.append(el('p', 'После публикации UID и ID видны гостям в ссылках. Не вводите ключи API или пароли.'));
  fields.append(el('h3', 'ID категорий номеров'));
  const rooms = state.routes
    .filter((p) => p.id)
    .map((p) => input(fields, pageName(p), 'cabins.' + p.id + '.bnovoRoomId', { optional: true }));
  for (const room of rooms) {
    room.inputMode = 'numeric';
    room.pattern = '[1-9][0-9]{0,9}';
    room.title = 'От 1 до 10 цифр, без нуля в начале';
  }
  const moduleField = (name) => form.elements.namedItem('booking.bnovo.' + name);
  const enabled = moduleField('enabled');
  const required = [...rooms, moduleField('uid'), moduleField('bookingBaseUrl')];
  const requireSettings = () => {
    for (const item of required) item.required = enabled.checked;
  };
  enabled.addEventListener('change', requireSettings);
  requireSettings();
  group('Гости', 'booking.limits', {
    minAdults: 'Минимум взрослых',
    defaultAdults: 'Взрослых по умолчанию',
    maxAdults: 'Максимум взрослых',
    maxChildren: ['Максимум детей', { min: 0 }],
    maxTotalGuests: 'Всего гостей',
    maxChildAge: ['Возраст ребёнка до, лет', { min: 0, max: 17 }],
  });
  group('Подписи формы', 'booking.labels', {
    datesLabel: 'Даты',
    datesPlaceholder: 'Подсказка к датам',
    guestsLabel: 'Гости',
    submitButton: 'Поиск',
    cabinBookButton: 'Бронирование',
    detailsButton: 'Подробнее',
  });
}

function technical() {
  open('Технические файлы');
  const tabs = el('div', '', 'file-tabs');
  fields.append(tabs);
  const items = [];
  function panel(name) {
    const area = el('section', '', 'file-panel');
    const tab = button(name, () => {
      items.forEach((item) => {
        item.area.hidden = item.area !== area;
        item.tab.ariaPressed = String(item.area === area);
      });
      fields.scrollTop = 0;
      editor.tab = name;
    });
    items.push({ tab, area });
    tabs.append(tab);
    fields.append(area);
    return area;
  }
  for (const key of ['robots', 'llms']) {
    const box = panel(key + '.txt');
    const area = input(box, key + '.txt', 'technical.' + key, { rows: 10, optional: true });
    area.className = 'code';
    box.append(
      uploadButton(
        'Загрузить ' + key + '.txt',
        '.txt,text/plain',
        false,
        async ([file]) => {
          if (file.size > 65536 || !/\.txt$/i.test(file.name))
            throw Error('Выберите текстовый файл UTF-8 до 64 КБ.');
          area.value = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
          area.oninput();
        },
        'outline',
      ),
    );
  }
  const generated = [
    [
      'llms-full.txt',
      'full',
      'Расширенное описание семи страниц. При публикации собирается из текстов сайта, цен и правил.',
    ],
    ['sitemap.xml', 'sitemap', 'Карта сайта формируется при публикации из семи адресов.'],
    [
      'Schema.org',
      'schema',
      'Страница «' +
        pageName(route) +
        '». Разметка JSON-LD встроена в HTML. Поля обновляются вместе с контентом сайта.',
    ],
  ].map(([name, key, message]) => {
    const box = panel(name);
    box.append(el('p', message));
    const area = el('textarea', '', 'code');
    area.rows = 12;
    area.readOnly = true;
    area.setAttribute('aria-label', name);
    area.placeholder = 'Подготовка черновика…';
    box.append(area);
    return { box, area, name, key };
  });
  (items.find((item) => item.tab.textContent === editor.tab) ?? items[0]).tab.click();
  request('technical?path=' + encodeURIComponent(route.path))
    .then((result) => {
      for (const { box, area, name, key } of generated) {
        area.value = key === 'schema' ? JSON.stringify(result.schema, null, 2) : result[key];
        const row = el('div', '', 'row');
        row.append(
          button('Скачать', () => {
            const url = URL.createObjectURL(new Blob([area.value], { type: 'text/plain;charset=utf-8' }));
            const link = el('a');
            link.href = url;
            link.download = key === 'schema' ? 'schema.jsonld' : name;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
          }),
        );
        if (state.published && key !== 'schema') {
          const link = el('a', 'Открыть на сайте');
          link.href = '/' + name;
          link.rel = 'noopener noreferrer';
          link.target = '_blank';
          row.append(link);
        }
        box.append(row);
      }
    })
    .catch((error) => generated.forEach(({ area }) => (area.placeholder = error.message)));
}
function edit(type, path, rect) {
  editor = { type, path };
  if (type === 'gallery' || type === 'image') return gallery(path, type === 'gallery');
  if (type === 'documents') return documentCard(path);
  if (type === 'yandex') {
    open('Рейтинг на Яндекс Картах');
    fields.append(
      el('p', 'Бейдж и отзывы обновляются Яндексом. Для смены организации измените адрес виджета отзывов.'),
    );
    input(fields, 'Адрес виджета отзывов', path);
    return;
  }
  if (type === 'map') {
    open('Объект на карте');
    const cabin = !!get(pending, path).badgeLabel;
    group('', path, {
      title: 'Название',
      subtitle: 'Подпись',
      ...(cabin ? { badgeLabel: 'Метка на карте' } : {}),
    });
    if (cabin) fields.append(el('small', '[price] подставляет цену домика.'));
    input(fields, 'Отметка выбранного объекта', 'territoryMap.selectedBadgeLabel');
    group('Карточка на карте', path, {
      popupTitle: 'Заголовок',
      popupSummary: 'Описание',
      ...(!cabin ? { popupPrice: ['Цена или условия', { optional: true }] } : {}),
      ctaLabel: 'Кнопка',
    });
    return;
  }
  const price = type === 'price';
  open(
    price ? 'Цена за ночь' : type === 'heading' ? 'Заголовок' : 'Правка текста',
    null,
    'Применить',
    'inline',
  );
  if (price) {
    input(fields, 'От, ₽', path, { min: 1 });
    fields.append(el('small', 'Обновится на странице домика, в карточках и на карте.'));
  } else if (/\.cards\.\d+\.(title|badgeValue|badgeLabel)$/.test(path)) {
    if (path.endsWith('.title')) input(fields, 'Заголовок', path);
    fields.append(el('small', 'Заполните оба поля, чтобы показать метку на фото.'));
    group('', path.slice(0, path.lastIndexOf('.')), {
      badgeValue: ['Значение', { optional: true }],
      badgeLabel: ['Подпись', { optional: true }],
    });
  } else {
    lines(path, Array.isArray(get(pending, path)) ? 'Строка' : 'Текст');
    if (path === 'homePage.hero.descriptionLines')
      fields.append(el('small', '[minPrice] подставляет минимальную цену.'));
  }
  const bounds = frame.getBoundingClientRect();
  if (!rect) {
    dialog.classList.remove('inline');
    fields.querySelector('input,textarea')?.focus();
    return;
  }
  const x = bounds.left + rect.left * scale;
  const y = bounds.top + rect.top * scale;
  const w = dialog.offsetWidth,
    h = dialog.offsetHeight;
  dialog.style.left = Math.max(6, Math.min(innerWidth - w - 6, x)) + 'px';
  dialog.style.top = Math.max(6, Math.min(innerHeight - h - 6, y)) + 'px';
  const first = fields.querySelector('input,textarea');
  first.focus();
  first.select();
}
function history() {
  open('История публикаций', null, '');
  fields.append(
    el('p', 'Восстановление заменяет черновик. Для изменения сайта потребуется отдельная публикация.'),
  );
  if (!state.history.length) fields.append(el('p', 'Публикаций пока нет.'));
  for (const [i, entry] of state.history.entries()) {
    const row = el('div', '', 'box');
    const stamp = new Date(entry.date).toLocaleString('ru-RU');
    const label = 'Версия ' + entry.revision + (entry.rebuilt ? ' · Пересборка' : '') + (i ? '' : ' · На сайте');
    row.append(el('strong', label), el('p', stamp));
    const restore = button(
      'Восстановить в черновик',
      () => {
        if (confirm('Заменить текущий черновик версией от ' + stamp + '?')) {
          busy(() =>
            commit(
              'restore',
              { release: entry.release, revision: state.draft.revision },
              'Версия восстановлена в черновик',
            ),
          );
        }
      },
      'history',
      'outline',
    );
    restore.disabled = !i && !changes.length;
    row.append(restore);
    fields.append(row);
  }
}
function summaryValue(value) {
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
  if (Array.isArray(value))
    return value.map((v, i) => i + 1 + '. ' + (v.alt || v.title)).join(' · ') || 'Нет фотографий';
  return String(value?.alt ?? value ?? 'Пусто').slice(0, 320);
}

function describe(path) {
  const keys = path.split('.');
  const [scope, group] = keys;
  const section = {
    site: 'Настройки базы',
    booking: 'Бронирование',
    homePage: 'Главная',
    territoryPage: 'Территория',
    informationPage: 'Информация',
    territoryMap: 'Карта',
    cultureAndRules: 'Правила',
    technical: 'Технические файлы',
    cabins: 'Домик ' + group?.split('-')[1] + ' м²',
  }[scope];
  const labels = {
    photos: 'Галерея',
    documents: 'Документы',
    faviconId: 'Фавикон',
    shareImageId: 'Обложка ссылки',
    priceFromRub: 'Цена за ночь',
    title: 'Заголовок',
    description: 'Описание',
    ogTitle: 'Заголовок для соцсетей',
    ogDescription: 'Описание для соцсетей',
    titleLines: 'Заголовок H1',
    headingLines: 'Заголовок',
    descriptionLines: 'Описание',
    cardTitle: 'Название карточки',
    cardImage: 'Фото карточки',
    heroImage: 'Обложка',
    backgroundImage: 'Фон',
    backgroundImageMobile: 'Фон на телефоне',
    image: 'Фото',
    illustration: 'Иллюстрация',
    label: 'Подпись',
    value: 'Значение',
    text: 'Текст',
    body: 'Условия',
    ctaLabel: 'Кнопка',
    ctaMidLabel: 'Кнопка в середине',
    ctaEndLabel: 'Кнопка в конце',
    buttonLabel: 'Подпись кнопки',
    closingText: 'Заключение',
    closingTag: 'Подпись',
    termsTitle: 'Условия',
    termsBody: 'Условия',
    capacityLabel: 'Вместимость',
    specsParts: 'Характеристики',
    amenitiesHeading: 'Заголовок удобств',
    roomsSectionHeading: 'Заголовок комнат',
    roomsSectionDescription: 'Описание комнат',
    relatedHeading: 'Другие домики',
    emptyPhotoText: 'Заглушка галереи',
    badgeValue: 'Метка',
    badgeLabel: 'Подпись метки',
    popupSummary: 'Описание на карте',
    popupPrice: 'Цена на карте',
    popupTitle: 'Название объекта',
    subtitle: 'Подзаголовок',
    selectedBadgeLabel: 'Выбранный объект',
    entryBadgeLabel: 'Въезд',
    counterNumber: 'Количество',
    counterLabelLines: 'Подпись счётчика',
    counterText: 'Текст счётчика',
    contactsHeading: 'Контакты',
    contactsCtaLabel: 'Кнопка контактов',
    documentsHeading: 'Заголовок документов',
    reviewsHeading: 'Заголовок отзывов',
    robots: 'robots.txt',
    llms: 'llms.txt',
    uid: 'ID модуля',
    bookingBaseUrl: 'Базовый адрес Bnovo',
    enabled: 'Переход в Bnovo',
    bnovoRoomId: 'ID категории',
    lang: 'Язык',
    openInNewTab: 'Открывать в новой вкладке',
    phoneDisplay: 'Телефон',
    email: 'Электронная почта',
    rating: 'Рейтинг',
    reviewsCountLabel: 'Отзывы',
    telegramUrl: 'Telegram',
    whatsappUrl: 'WhatsApp',
    checkIn: 'Время заезда',
    checkOut: 'Время выезда',
    petsAllowed: 'Размещение с животными',
    brand: 'Название',
    addressShort: 'Краткий адрес',
    addressFull: 'Адрес',
    adminHours: 'Часы работы',
    workingHoursFooter: 'Режим работы в подвале',
  };
  const last = keys.at(-1);
  let name = labels[last] || 'Текст и настройки';
  if (/^\d+$/.test(last)) name = (labels[keys.at(-2)] || 'Строка') + ' · ' + (Number(last) + 1);
  if (group === 'seo' || keys.includes('seo')) name = 'SEO · ' + name;
  return section + ' · ' + name;
}
function compare(box, before, after) {
  const oldText = summaryValue(before),
    newText = summaryValue(after);
  if (oldText !== newText) box.append(el('del', oldText), el('ins', newText));
  if (before?.assetId && before.assetId !== after?.assetId) {
    const grid = el('div', '', 'grid');
    for (const value of [before, after]) {
      const file = el('img');
      file.src = imageUrl(value.assetId);
      file.alt = value.alt;
      grid.append(file);
    }
    box.append(grid);
  } else if (oldText === newText) box.append(el('p', 'Изменён файл или порядок материалов.'));
}
function review() {
  const ready = changes.length || !state.published;
  open(
    'Публикация',
    () => commit('publish', { revision: state.draft.revision }, 'Семь страниц опубликованы локально'),
    ready ? 'Опубликовать' : '',
  );
  fields.append(
    el(
      'p',
      ready
        ? 'Будут обновлены все семь локальных страниц и технические файлы.'
        : 'Все изменения уже опубликованы.',
    ),
  );
  for (const change of changes) {
    const box = el('div', '', 'diff');
    box.append(el('strong', describe(change.path)));
    if (/\.(shareImageId|faviconId)$/.test(change.path)) {
      const role = change.path.endsWith('faviconId') ? 'favicon' : 'share';
      const line = el('div', '', 'grid');
      for (const id of [change.before, change.after]) {
        if (!id) line.append(el('p', 'По умолчанию'));
        else {
          const img = el('img');
          img.src = './brand/' + role + '/' + id;
          img.alt = 'Изображение';
          img.style.objectFit = 'contain';
          line.append(img);
        }
      }
      box.append(line);
    } else compare(box, change.before, change.after);
    fields.append(box);
  }
}
const actions = { seo, site: baseSettings, booking, technical, history };
for (const b of document.querySelectorAll('[data-action]'))
  b.onclick = () => {
    if (!state) return;
    hideMobile();
    editor = { action: b.dataset.action };
    actions[b.dataset.action]();
  };
$('#publish').onclick = $('#changes').onclick = () => {
  if (state) review();
};
$('#logout').onclick = () =>
  busy(async () => {
    await request('logout', {});
    forget();
    location.replace(panel.href);
  });

function reopen(saved) {
  if (!saved) return;
  const draft = structuredClone(state.draft);
  const conflicts = [];
  const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
  let changed = false;
  for (const change of saved.changes) {
    const { path, before, after } = change;
    let current = draft;
    for (const key of path.split('.')) {
      if (!current || !Object.hasOwn(current, key) || key === '__proto__') throw Error('Форма изменилась.');
      current = current[key];
    }
    if (same(current, after)) continue;
    if (!same(current, before)) conflicts.push(change);
    else set(draft, path, after);
    changed = true;
  }
  if (!changed) {
    forget();
    return notify('Эти изменения уже сохранены.');
  }
  if (conflicts.length) {
    open('Черновик изменён в другой вкладке', null, '');
    fields.append(el('p', 'Скопируйте нужные правки перед закрытием. Серверный черновик не изменён.'));
    for (const { path, after } of saved.changes) {
      const value = el('textarea');
      value.readOnly = true;
      value.value = typeof after === 'object' ? JSON.stringify(after, null, 2) : String(after);
      fields.append(el('strong', describe(path)), value);
    }
    return;
  }
  restored = draft;
  editor = saved.editor;
  if (editor.removal) {
    open('Удаление документа', null, 'Убрать из черновика');
    fields.append(el('p', 'Карточка будет удалена из черновика после применения.'));
  } else if (editor.action) actions[editor.action]();
  else edit(editor.type, editor.path);
  fields.prepend(el('p', 'Восстановлены несохранённые правки. Проверьте их перед применением.', 'expiry'));
}
try {
  refresh(await request('state'));
  sidebar();
  const saved = await recover().catch((error) => { report(error); return null; });
  navigate(state.routes.find((page) => page.path === saved?.page) ?? state.routes[0]);
  reopen(saved);
} catch (error) {
  report(error);
}
