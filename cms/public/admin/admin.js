import { attachEditor } from './editor.js';

const $ = (selector) => document.querySelector(selector);
const frame = $('#site'),
  dialog = $('#dialog'),
  fields = $('#fields'),
  form = $('#form');
const narrow = matchMedia('(max-width:980px)');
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
  if (dialog.open) {
    $('#error').hidden = false;
    $('#error').textContent = error.message;
  } else notify(error.message);
}
async function request(action, payload) {
  const multipart = payload instanceof FormData;
  const response = await fetch(
    '/admin/' + action,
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
  const result = await response.json();
  if (response.status === 401)
    throw Error('Сессия истекла. Скопируйте несохранённые правки и обновите страницу для входа.');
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
    $('#apply').disabled = false;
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
function navigate(page, hash = '', keep = false) {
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
    const fallback = state.routes.find((r) => r.path === current?.pathname);
    if (fallback) return navigate(fallback, current.hash);
    if (!attachEditor(frame, mode, state.routes, navigate, edit, icon)) {
      report(Error('Не удалось показать страницу. Обновите редактор.'));
      return;
    }
    const doc = frame.contentDocument;
    const restore = () => {
      if (hash) doc.getElementById(hash.slice(1))?.scrollIntoView();
      else frame.contentWindow.scrollTo(0, scroll);
    };
    restore();
    doc.fonts.ready.then(restore);
  };
  const query = new URLSearchParams({ path: page.path, mode, revision: state.draft.revision });
  frame.contentWindow.location.replace('/admin/preview?' + query);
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
      typeof after !== 'object')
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
async function commit(action, data, message) {
  const result = await request(action, data);
  refresh(result);
  dialog.close();
  if (action !== 'publish') navigate(route, '', true);
  notify(message);
}
function open(title, save, apply = 'Применить', cls = '') {
  pending = structuredClone(state.draft);
  dialog.className = cls;
  dialog.removeAttribute('style');
  form.removeAttribute('style');
  fields.replaceChildren();
  $('#modalTitle').textContent = title;
  $('#error').hidden = true;
  $('#apply').textContent = apply;
  $('#apply').hidden = !apply;
  $('#cancel').textContent = apply ? 'Отмена' : 'Закрыть';
  form.onsubmit = (event) => {
    event.preventDefault();
    if (apply)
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
dialog.oncancel = (event) => {
  event.preventDefault();
  cancel();
};
window.addEventListener('beforeunload', (event) => {
  if (dialog.open && differences(state.draft, pending).length) event.preventDefault();
});
function input(container, label, path, options = {}) {
  const value = get(pending, path);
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
      $('#apply').textContent = 'Загрузка…';
      try {
        await onFiles([...files]);
      } finally {
        picker.value = '';
        $('#apply').textContent = 'Применить';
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
  return state.images[id] || '/admin/thumb/' + id;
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
function documents() {
  open('Документы', null, 'Применить', 'wide');
  const docs = pending.informationPage.documents;
  function draw() {
    const scroll = fields.scrollTop;
    fields.replaceChildren(
      el('p', 'От 1 до 6 документов, до 20 МБ каждый. Ссылка в подвале обновится вместе с PDF политики.'),
    );
    if (docs.length < 6)
      fields.append(
        uploadButton('Добавить PDF', 'application/pdf', false, async ([file]) => {
          const title = file.name.replace(/\.pdf$/i, '');
          docs.push({
            id: crypto.randomUUID(),
            pdfId: await upload(file, 'pdf'),
            title,
            meta: 'PDF',
            pagesLabel: 'PDF',
            previewImage: { assetId: docs[0].previewImage.assetId, alt: title },
          });
          draw();
          fields.scrollTop = fields.scrollHeight;
        }),
      );
    const grid = el('div', '', 'grid');
    fields.append(grid);
    docs.forEach((doc, i) => {
      const path = 'informationPage.documents.' + i;
      const card = el('section', '', 'box');
      const row = el('div', '', 'row');
      const policy = doc.id === 'privacy-policy';
      row.append(el('strong', policy ? 'Политика' : 'Документ ' + (i + 1)));
      reorder(row, docs, i, draw, !policy);
      card.append(row);
      const link = el('a', 'Открыть PDF');
      link.href = '/admin/pdf/' + doc.pdfId;
      link.target = '_blank';
      link.rel = 'noopener';
      const actions = el('div', '', 'row');
      actions.append(
        link,
        uploadButton(
          'Заменить PDF',
          'application/pdf',
          false,
          async ([file]) => {
            doc.pdfId = await upload(file, 'pdf');
            draw();
            fields.querySelector('p').textContent =
              'PDF заменён. Нажмите «Применить», чтобы сохранить черновик.';
          },
          'outline',
        ),
      );
      card.append(actions);
      input(card, 'Название', path + '.title', { rows: 2 });
      input(card, 'Редакция и формат', path + '.meta');
      input(card, 'Количество листов', path + '.pagesLabel');
      const preview = el('div', '', 'row');
      const img = el('img');
      img.src = imageUrl(doc.previewImage.assetId);
      img.width = 52;
      img.alt = '';
      preview.append(
        img,
        uploadButton(
          'Обложка',
          formats,
          false,
          async ([file]) => {
            doc.previewImage.assetId = await upload(file, 'card');
            draw();
          },
          'outline',
        ),
      );
      card.append(preview);
      input(card, 'Описание обложки (alt)', path + '.previewImage.alt');
      grid.append(card);
    });
    fields.scrollTop = scroll;
  }
  draw();
}
function seo() {
  const root = route.id ? 'cabins.' + route.id : route.template + 'Page';
  const h1 =
    root + (route.id ? '.title' : route.template === 'information' ? '.contactsHeading' : '.hero.titleLines');
  open('SEO · ' + pageName(route));
  fields.append(el('p', route.path));
  lines(h1, 'Заголовок H1');
  group('Поисковая выдача', root + '.seo', {
    title: 'Заголовок (title)',
    description: ['Описание (description)', { rows: 4 }],
  });
  if (route.id || route.path === '/')
    fields.append(
      el('small', route.id ? '[price] подставляет цену домика.' : '[minPrice] подставляет минимальную цену.'),
    );
  group('Социальные сети', root + '.seo', { ogTitle: 'Заголовок', ogDescription: ['Описание', { rows: 3 }] });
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
    rating: 'Рейтинг',
    reviewsCountLabel: 'Подпись к рейтингу',
    mapsPlaceUrl: 'Ссылка на организацию',
    mapEmbedUrl: 'Адрес виджета карты',
    reviewsEmbedUrl: 'Адрес виджета отзывов',
  });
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
    uid: ['ID модуля (UID)', { optional: true }],
    lang: ['Язык', { choices: { ru: 'Русский', en: 'Английский' } }],
    openInNewTab: 'Открывать в новой вкладке',
  });
  fields.append(el('h3', 'ID категорий номеров'));
  state.routes
    .filter((p) => p.id)
    .forEach((p) => input(fields, pageName(p), 'cabins.' + p.id + '.bnovoRoomId', { optional: true }));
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
  for (const key of ['robots', 'llms']) {
    const area = input(fields, key + '.txt', 'technical.' + key, { rows: 7, optional: true });
    area.className = 'code';
    fields.append(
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
  fields.append(el('p', 'sitemap.xml формируется из семи адресов при каждой публикации.'));
  const link = el('a', 'Открыть опубликованный sitemap.xml', 'outline');
  link.href = '/sitemap.xml';
  link.target = '_blank';
  if (state.published) fields.append(link);
}

function edit(type, path, rect) {
  if (type === 'gallery' || type === 'image') return gallery(path, type === 'gallery');
  if (type === 'documents') return documents();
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
    row.append(el('strong', 'Версия ' + entry.revision + (i ? '' : ' · На сайте')), el('p', stamp));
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
    compare(box, change.before, change.after);
    fields.append(box);
  }
}
const actions = { seo, site: baseSettings, booking, technical, documents, history };
for (const b of document.querySelectorAll('[data-action]'))
  b.onclick = () => {
    if (!state) return;
    hideMobile();
    actions[b.dataset.action]();
  };
$('#publish').onclick = $('#changes').onclick = () => {
  if (state) review();
};
$('#logout').onclick = () =>
  busy(async () => {
    await request('logout', {});
    location.reload();
  });
try {
  refresh(await request('state'));
  sidebar();
  navigate(state.routes[0]);
} catch (error) {
  report(error);
}
