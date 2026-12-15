# Финальная техническая спецификация по макету «TOTEM» (Figma → Frontend)

> **Источник правды:** актуальный файл `totem` в Figma (`https://www.figma.com/design/TLJm5OpzHMIkMNRYQvts44/totem`), включая финальные правки пагинации и мобильной секции `section-documents`.  
> **Назначение:** исчерпывающий контракт для кодинг-агента по чистке устаревших заглушек, обновлению дизайн-токенов, вёрстке всех 4 страниц, интерактивной механике и единой схеме данных под будущую админ-панель и интеграцию Bnovo.

---

## 1. Карта страниц, сетки и ревизия старых решений

### 1.1. Актуальная карта страниц и маршрутизация

В актуальной Figma отрисованы **4 полноценные страницы** на **3 брейкпоинтах** (`1440px`, `768px`, `360px`), плюс отдельный демонстрационный экран `section_documents — hover state` (`1440px`):

| Страница в Figma | Предлагаемый маршрут | Фреймы (ширина × высота) | Назначение и состав секций сверху вниз |
|---|---|---|---|
| **Главная** (`main`) | `/` | `main-1440` (`1440×5571`), `main-768` (`768×4197`), `main-360` (`360×5983`) | 1. `section_01-hero` (фото + градиент, `navigation`, H1, описание, плашка `yandex-rating`, `booking-search`)<br>2. `section_02-cabins` (`heading`, bento-сетка 4 карточек домиков + блок счётчика «08 ДОМИКОВ» с декором ветки сосны)<br>3. `section_03-infrastructure` (`heading`, bento-сетка 4 карточек `card-infrastructure_object` + 1 `card-metric` «1.4 км», замыкающая строка)<br>4. `section_04-territory_map` (тёмный фон `#19271E`, `heading-wrapper`, интерактивная карта `map` + список 8 пунктов `map-list_item` + CTA)<br>5. `section_05-footer` (`footer`) |
| **Страница домика** (`cabin_90` — эталон динамического шаблона) | `/domiki/[slug]/` (4 роута: `cabin-90`, `cabin-65`, `cabin-50`, `cabin-30`) | `cabin_90-1440` (`1440×5963`), `cabin_90-768` (`768×4090`), `cabin_90-360` (`360×5339`) | 1. `section-hero` (фото + нижний градиент + `navigation` + `hero-cabin_information` на прогрессивном блюре: H1, вместимость, цена, кнопка `ЗАБРОНИРОВАТЬ →` — **без `booking-search`**)<br>2. `section-amenities` («ЧТО ЕСТЬ В ДОМИКЕ» — сетка иконок с подписями)<br>3. `section-room_details` (`heading`, список карточек комнат `base_element` `theme=light`, кнопка `ЗАБРОНИРОВАТЬ →`)<br>4. `section-culture_and_rules` (аккордеон правил с фото-подложкой — см. примечание ниже)<br>5. `section-related_cabins` («ДРУГИЕ ДОМИКИ» — 3 карточки остальных домиков)<br>6. `section-footer` (`footer`) |
| **Территория** (`territory`) | `/territory/` | `territory-1440` (`1440×7889`), `territory-768` (`768×5833`), `territory-360` (`360×6916`) | 1. `section_01-hero` (светлый фон `#F4ECE7`, `navigation`, H1, описание, CTA, иллюстрация коттеджа)<br>2. `section_02-base_elements` (`heading-wrapper`, **5 карточек** `base_element` `theme=dark` + 2 кнопки CTA между/после групп)<br>3. `section-culture_and_rules` (фото сосны + манифест + 5 аккордеонов `info_plate`)<br>4. `section_04-nearby_places` (`heading`, bento-сетка на `1440`/`768` или слайдер с `pagination` на `360` + `card-metric` + замыкающая строка + CTA)<br>5. `section_05-territory_map` (тёмный блок интерактивной карты)<br>6. `section_06-footer` (`footer`) |
| **Информация** (`information`) | `/information/` (также якоря `#contacts`, `#documents`, `#reviews`) | `information-1440` (`1440×3049`), `information-768` (`768×2397`), `information-360` (`360×2573`) | 1. `header-site_navigation` (`navigation`, активный пункт «Информация» цветом `#D6B9AA`)<br>2. `section-contacts` (`heading`, адрес + режим работы + карточка каналов связи с телефоном, email, Telegram, WhatsApp, CTA + контейнер под Яндекс.Карту)<br>3. `section-documents` (`heading`, 4 карточки `card-document` веером на `1440`/`768`, горизонтальный слайдер + `pagination` на `360`)<br>4. `section-reviews` (`heading` + контейнер под iframe отзывов Яндекс.Карт)<br>5. `section-site_footer` (`footer`) |

> **Важное уточнение по `cabin_90` на `768`/`360`:** в `cabin_90-1440` блок правил — это единая секция `section-culture_and_rules` (как на `territory`, с фото сосны и аккордеоном `info_plate`), а в `cabin_90-768` и `cabin_90-360` остался старый черновой блок `section-house_rules` (4 статичные карточки на `#19271E`). **На сайте используем единый адаптивный компонент `section-culture_and_rules` (как в `territory-1440/768/360`) на всех трёх брейкпоинтах**, чтобы правила были синхронизированы из одного источника данных.

### 1.2. Адаптивная система, брейкпоинты и контейнеры

Сохраняем пропорциональное fluid-масштабирование через `html { font-size }` (`1rem = 10px` на эталонной ширине), **без `transform: scale()` и `zoom`**:
- **Mobile (`360`):** `viewport < 640px` → `--bp-base: 360; --vw-clamped: clamp(360px, 100vw, 639px);` (ниже `360px` вёрстка безопасно сжимается до `320px` без горизонтального скролла).
- **Tablet (`768`):** `640px – 1023px` → `--bp-base: 768; --vw-clamped: clamp(640px, 100vw, 1023px);`.
- **Desktop (`1440`):** `>= 1024px` → `--bp-base: 1440; --vw-clamped: clamp(1024px, 100vw, 1900px);` (свыше `1900px` масштаб фиксируется, холст центрируется).

#### Единая шкала горизонтальных отступов (силовая линия сетки)
Внутренние боковые отступы у мастер-компонента `heading` **обнулены (`padding-inline: 0`)**. Вся страница подчиняется **двум сценариям**:
- **Горизонтальный padding контейнера:** `1440px` → **`32px`** (контентная ширина `1376px`), `768px` → **`16px`** (контентная ширина `736px`), `360px` → **`12px`** (контентная ширина `336px`).
- **Сценарий А (стандартные секции):** боковые отступы (`32px / 16px / 12px`) заданы самой секции (`section_02-cabins`, `section_03-infrastructure`, `section-amenities`, `section-culture_and_rules`, `section-related_cabins`, `section-contacts`, `section-reviews`, `section-documents` на `1440/768`, `section_04-nearby_places` на `1440/768`, `footer-contacts_and_navigation`). Все вложенные контейнеры имеют `padding-inline: 0; width: 100%` (без двойных отступов).
- **Сценарий Б (full-bleed секции):** сама секция имеет `padding-inline: 0`, а заголовок обёрнут в локальный `.heading-wrapper` с `padding-inline: 32px / 16px / 12px`, чтобы контент ниже примыкал к краю экрана:
  - `section_04-territory_map` / `section_05-territory_map` (карта упирается в правый край на `1440`/`768` и во всю ширину на `360`);
  - `section_02-base_elements` (`territory-1440/768`) и `section-room_details` (`cabin_90-1440`): карточки `base_element` примыкают вплотную к **левому** краю (`padding-left: 0; padding-right: 32px / 16px`, правые углы скруглены `0 32px 32px 0`), а на `360px` переходят в Сценарий А (`padding-inline: 12px`, радиус со всех сторон);
  - `section-documents` (`information-360`) и `section_04-nearby_places` (`territory-360`): горизонтальные карусели скроллятся от края до края (`padding-inline: 12px` / `16px` внутри скролл-трека).

#### Точные CSS Grid параметры Bento-сеток
1. **Сетка домиков (`section_02-cabins`):**
   - `1440px`: `grid-template-columns: repeat(6, 1fr); grid-template-rows: repeat(8, 1fr); gap: 16px; height: 1400px;`
     - `cabin-50`: `col 1 / span 3`, `row 1 / span 3` (`680×515`)
     - `cabin-65`: `col 1 / span 3`, `row 4 / span 3` (`680×515`)
     - `cabin-90`: `col 4 / span 3`, `row 1 / span 4` (`680×692`)
     - `cabins-count («08»)`: `col 4 / span 3`, `row 5 / span 2` (`680×338`) + декоративная ветка сосны (`position: absolute`, правый край)
     - `cabin-30`: `col 1 / span 6`, `row 7 / span 2` (`1376×338`)
   - `768px`: те же `6×8`, `gap: 12px`, `height: 1020px`, те же span-области (`362×375`, `362×504`, `362×246`, `736×246`).
   - `360px`: вертикальный стек (`display: flex; flex-direction: column; gap: 16px;`) — сначала блок «08», затем 4 карточки домиков (`width: 100%`).
2. **Сетка инфраструктуры (`section_03-infrastructure`) и «Что рядом» (`section_04-nearby_places`):**
   - `1440px`: `grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(5, 1fr); gap: 16px;` (`height: 723px` на главной, `809px` на территории):
     - Большая карточка 1 (Бассейн / Пляж): `col 1 / span 5`, `row 1 / span 3` (`854px`)
     - Карточка 2 (Баня / Лесные тропы): `col 6 / span 3`, `row 1 / span 3` (`506px`)
     - Карточка 3 (Мангал / Джанхот): `col 1 / span 3`, `row 4 / span 2` (`506px`)
     - Карточка 4 (Сосновый бор / Геленджик): `col 4 / span 3`, `row 4 / span 2` (`506px`)
     - Метрика `card-metric` («1.4 км»): `col 7 / span 2`, `row 4 / span 2` (`332px`)
   - `768px`: `grid-template-columns: repeat(12, 1fr); grid-template-rows: repeat(5, 1fr); gap: 12px; height: 642px;`
     - Верхний ряд: `col 1 / span 7` (`424×380`) + `col 8 / span 5` (`300×380`)
     - Нижний ряд: 3 равные колонки по `span 4` (`237×250` каждая, последняя — `card-metric`).
   - `360px`: на `main-360` — вертикальный стек (`gap: 12px`); на `territory-360` — горизонтальный слайдер (`cards 296×300px`, `gap: 12px`) + `pagination` + `card-metric` под слайдером.

#### Вертикальный ритм секций (`padding-block` / `gap`)
- `main`: Hero (`h: 800 / 680 / 700`), `cabins` & `infrastructure` (`pad-y: 128 / 72 / 64`, `gap: 48 / 32 / 32`), `territory_map` (`pad-top: 72 / 48 / 48`, `pad-bottom: 0 / 48 / 48`).
- `cabin_90`: Hero (`h: 864 / 720 / 624`), `amenities` (`pad-y: 128 / 48 / 40`), `room_details` (`pad-y: 64 / 48 / 40`), `culture_and_rules` (`pad-y: 128 / 48 / 96`), `related_cabins` (`pad-y: 72 / 48 / 40`).
- `territory`: Hero (`h: 800 / 716 / 595`), `base_elements` (`pad-y: 128 / 64 / 48`), `culture_and_rules` (`pad-y: 128 / 48 / 96`), `nearby_places` (`pad-y: 128 / 64 / 48`), `territory_map` (`pad-top: 72 / 48 / 48`).
- `information`: `contacts` (`pad-y: 64 / 48 / 40`), `documents` (`pad-y: 128 / 72 / 48`), `reviews` (`pad-y: 64 / 48 / 40`).

### 1.3. Ревизия старого кода: чего в актуальной Figma БОЛЬШЕ НЕТ (удалить / переписать)

При чистке репозитория (`domiki-totem/src`) кодинг-агенту необходимо **полностью удалить или заменить**:
1. **`modals/CabinDetailModal.astro` — УДАЛИТЬ.** Больше никаких модальных окон с подробностями домика. Все кнопки `ПОДРОБНЕЕ →` из `card-cabin` и `map-popup` ведут на отдельную страницу `/domiki/[slug]/`.
2. **`modals/LegalModal.astro` — УДАЛИТЬ.** Все документы, реквизиты и политика переехали на страницу `/information/#documents` (и открываются напрямую как PDF / отдельная страница).
3. **`modals/BnovoModal.astro` (iframe-заглушка) — УДАЛИТЬ.** Плашка `booking-search` теперь имеет собственный кастомный UI календаря и гостей, а финальный сабмит и кнопки `ЗАБРОНИРОВАТЬ →` будут уводить в Bnovo по URL с GET-параметрами (на текущем этапе — хук/заготовка под редирект без старой модалки).
4. **Старый `BookingSearch.astro` (4 поля: `ЗАЕЗД`, `ВЫЕЗД`, `ГОСТИ`, `КАТЕГОРИЯ` + нативные `<input type="date">`) — ПЕРЕПИСАТЬ ПОЛНОСТЬЮ.** В новом дизайне ровно **3 пилла**: 1) объединённый `Заезд — выезд`, 2) `Гости`, 3) кнопка `Подобрать домик →` (вариант `accent-2` цвета `#D6B9AA`). Поля «Категория» больше нет. На страницах домиков `booking-search` не размещается.
5. **Старая навигация в `Navigation.astro` (4 пункта `ДОМИКИ / ТЕРРИТОРИЯ / ДОКУМЕНТЫ (#footer) / КОНТАКТЫ (#footer)` и только 1 состояние) — ОБНОВИТЬ.** В шапке теперь ровно **3 ссылки**: `ДОМИКИ`, `ТЕРРИТОРИЯ`, `ИНФОРМАЦИЯ` (`/information/`) + кнопка `ЗАБРОНИРОВАТЬ →`, плюс **свёрнутое состояние (`state=closed`)** — компактный островок с шевроном вниз при скролле.
6. **Устаревший Hero главной (`HeroHome.astro`):** добавить плашку рейтинга Яндекса `yandex-rating` (`5.0` + 5 звёзд + `156 отзывов`) на все 3 разрешения и заменить старый scrim на новый линейный градиент `rgba(0,0,0,0.22) → rgba(0,0,0,0.58)`.
7. **Устаревший `backdrop-filter: blur(24px)` и `bg-blur/progressive-24_0` — ЗАМЕНИТЬ.** В проекте остались только `16px` (`bg-blur/uniform-16` с внутренней обводкой `1px solid rgba(255,255,255,0.08)`) и `bg-blur/progressive-16_0` (без обводки).
8. **Устаревшие вложенные абсолютные контейнеры фото/оверлея в `card-cabin` и `card-infrastructure_object` — УПРОСТИТЬ.** Фон и затемнение `rgba(0,0,0,0.32)` накладываются непосредственно на корневой контейнер карточки; внутри `card-infrastructure_object` используется обёртка `card-badge_container` + `badge` (uniform blur + белая обводка 8%) и `object_description` (progressive blur без обводки).
9. **Устаревший список из 6 блоков и 3 метрик на странице `/territory/` (`site-content.json → territoryPage.elements`) — СИНХРОНИЗИРОВАТЬ.** В актуальной Figma в `section_02-base_elements` ровно **5 карточек** `base_element` (Wi-Fi объединён с «Парковка и безопасность», а «60 соток / дети / лес / пляж» — в «Досуг и лес»), и у каждой карточки **по 2 стеклянные плашки-метрики** (не 3).
10. **Устаревшие `tokens.css` (старые `line-height`, отсутствие новых токенов теней/градиентов/внешних цветов/обводки) — ОБНОВИТЬ по Блоку 2.**
11. **Старые цвета пагинации — ОБНОВИТЬ** на `#728479` (активный пилл) и `#B4BEB8` (неактивные точки).

---

## 2. Дизайн-токены из актуального брендбука (`palette` и `typography`)

### 2.1. Цветовая палитра (`totem / colors`)

Все 16 актуальных цветовых переменных (плюс явное назначение в обновлённой `pagination`):

| Группа | Токен | CSS Custom Property | HEX | RGBA | Назначение |
|---|---|---|---|---|---|
| **Beige** | `beige/white` | `--totem-white` | `#FFFFFF` | `rgba(255, 255, 255, 1)` | Чистый текст на тёмном, фон попапов календаря/гостей, карточка контактов, пиллы `booking_field` (default), активный пин карты, фон `hover`-кружка стрелки документов |
| **Beige** | `beige/beige-light` | `--totem-beige-light` | `#F4ECE7` | `rgba(244, 236, 231, 1)` | Базовый светлый фон страниц `territory`/`information`, фон `base_element` (light), `drawer_panel`, `map-popup`, `mode_switch`, `child_age-picker_card`, `hover` ячейки календаря, разделители |
| **Beige** | `beige/beige-brand` | `--totem-beige-brand` | `#D6B9AA` | `rgba(214, 185, 170, 1)` | Тёплый акцент: кнопка `accent-2` («Подобрать домик»), активный пункт меню, крупные цифры (`1.4 км`, `до +30°`), активный маркер списка карты, шевроны в `info_plate` |
| **Beige** | `beige/wood` | `--totem-wood` | `#706059` | `rgba(112, 96, 89, 1)` | Заголовки H2 на светлых секциях, заголовки комнат `base_element` (light), заголовок `map-popup`, телефон в `burger_menu`, дорожки на карте |
| **Green** | `green/soft_coniferous` | `--totem-soft-coniferous` | `#B4BEB8` | `rgba(180, 190, 184, 1)` | **Неактивные точки `pagination`**, диапазон дат `in_range` в календаре, подписи на тёмном, плейсхолдеры Яндекс.Карт/Отзывов, текст `label` в активном `booking_field`, `hover`-маркер карты, CTA-заголовок в футере |
| **Green** | `green/moss` | `--totem-moss` | `#728479` | `rgba(114, 132, 121, 1)` | **Активный пилл `pagination`**, активный пилл `booking_field`, выбранные даты `selected_start`/`selected_end`/`selected_single` и `today_dot`, активный таб `mode_switch`, активный `calendar-date_pill`, выбранный чип возраста, hover/active кнопок, default-пины и active-пункт списка карты, `disabled`-даты календаря |
| **Green** | `green/coniferous` | `--totem-coniferous` | `#2F4A3A` | `rgba(47, 74, 58, 1)` | Карточки `card-metric` и `base_element` (dark), кнопка `accent`, нижний стоп градиента `card-document`, `hover`-пункт списка карты, текст описаний на светлом |
| **Green** | `green/spruce` | `--totem-spruce` | `#19271E` | `rgba(25, 39, 30, 1)` | Primary Dark: тёмные секции карты и футера, основной тёмный текст, кнопки `dark` и стрелки слайдера, иконка `arrow_straight` в `hover` карточки документа, база теней `rgba(25,39,30,…)` |
| **Blur** | `blur/transparent` | `--totem-blur-transparent` | `#2F4A3A` | `rgba(47, 74, 58, 0.01)` | Почти прозрачная база для стеклянных панелей (`card-cabin`, `badge`, `yandex-rating`, `base_element` метрики) и прогрессивного блюра, а также верхний стоп градиента `card-document` |
| **Blur** | `blur/coniferous` | `--totem-blur-coniferous` | `#2F4A3A` | `rgba(47, 74, 58, 0.24)` | Подложка `info_plate`, default-строк `map-list_item`, гигантского вордмарка `ТОТЕМ` в футере |
| **Blur** | `blur/img-darker` | `--totem-blur-img-darker` | `#000000` | `rgba(0, 0, 0, 0.32)` | Затемнение поверх фото в `card-cabin`, `card-infrastructure_object`, `section-culture_and_rules`; фон `navigation` и `backdrop_blur_scrim` бургера; дополнительный слой затемнения в `card-document` (`state=dimmed`) |
| **Stroke** | `badge/white-8` | `--totem-glass-border` | `#FFFFFF` | `rgba(255, 255, 255, 0.08)` | Внутренняя «стеклянная» обводка `1px` для **всех** элементов с `bg-blur/uniform-16` |
| **Gradient** | `gradient/hero-top` | `--totem-hero-top` | `#000000` | `rgba(0, 0, 0, 0.22)` | Верхняя точка градиента Hero главной страницы |
| **Gradient** | `gradient/hero-bottom` | `--totem-hero-bottom` | `#000000` | `rgba(0, 0, 0, 0.58)` | Нижняя точка градиента Hero главной и Hero страницы домика |
| **External** | `external/yandex-red` | `--totem-yandex-red` | `#FB3F1C` | `rgba(251, 63, 28, 1)` | Бейдж логотипа Яндекс.Карт (в `yandex-rating`) |
| **External** | `external/yandex-star` | `--totem-yandex-star` | `#FFCE46` | `rgba(255, 206, 70, 1)` | Иконка `star_fill` в плашке `yandex-rating` |

> **Пагинация (`pagination`):** активный индикатор — **`#728479` (`green/moss`)**, неактивные индикаторы — **`#B4BEB8` (`green/soft_coniferous`)**.  
> **Иконки мессенджеров на `/information/` (`section-contacts`):** `Telegram` и `WhatsApp` выполнены на белой/брендовой подложке (`41×41px`).

### 2.2. Типографика (`Futura PT`, 30 стилей по 3 адаптивам)

Единственное семейство: **`'Futura PT'`**, начертания строго **`Book` (`font-weight: 400`)** и **`Light` (`font-weight: 300`)**.  
*(Обратить внимание на изменения `line-height` и `font-size` относительно старого `tokens.css` — помечены жирным.)*

| Роль (`totem/*`) | Weight | Text-transform | `1440px` (`fs / lh / ls`) | `768px` (`fs / lh / ls`) | `360px` (`fs / lh / ls`) |
|---|---|---|---|---|---|
| `h1/*-book` | `400` | `uppercase` | `56px` / **`110%`** / `0` | **`38px`** / `120%` / `0` | `28px` / **`110%`** / `0` |
| `h2/*-book` | `400` | `uppercase` | `48px` / `105%` / `1px` | `36px` / `105%` / `1px` | `26px` / `110%` / `0.5px` |
| `h3/*-book` | `400` | `uppercase` | `32px` / `110%` / `1px` | `24px` / `110%` / `1px` | `20px` / `115%` / `0.5px` |
| `label/*-large` | `400` | `none` | `22px` / **`110%`** / `1px` | `16px` / **`110%`** / `1px` | `14px` / **`110%`** / `0.5px` |
| `label/*-small` | `400` | `uppercase` | `14px` / `120%` / `1px` | `12px` / `120%` / `1px` | **`10px`** / `120%` / `0.8px` |
| `label/*-accent` | `300` | `none` | `96px` / `100%` / `0` | `72px` / `100%` / `0` | `56px` / `100%` / `0` |
| `p/*-big` | `400` | `none` | `21px` / **`120%`** / `0` | `18px` / **`120%`** / `0` | `16px` / **`120%`** / `0` |
| `p/*-small` | `400` | `none` | `14px` / **`120%`** / `0` | `13px` / `150%` / `0` | `12px` / **`120%`** / `0` |
| `design-accent/*-contact` | `400` | `none` | `36px` / `130%` / `0` | `28px` / `130%` / `0` | `22px` / `130%` / `0` |
| `design-accent/*-wordmark` | `400` | `uppercase` | `256px` / `73%` / `128px` | `136px` / `73%` / `68px` | `64px` / `73%` / `32px` |

### 2.3. Рецепты эффектов: стекломорфизм, прогрессивный блюр, градиенты и тени

#### Стекломорфизм (`bg-blur/uniform-16`) — всегда С обводкой `badge/white-8`
Применяется на: `navigation` (open & closed), `burger_menu > backdrop_blur_scrim`, `info_plate`, `card-cabin > glass_panel`, `card-infrastructure_object > badge`, `base_element > key_metrics` и стрелки/пагинация слайдера, `yandex-rating`.

```css
.glass-uniform-16 {
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08); /* inside stroke: badge/white-8 */
  /* Плюс фоновая заливка по контексту:
     - navigation / scrim / slider-pagination: background: rgba(0, 0, 0, 0.32); (blur/img-darker)
     - info_plate:                             background: rgba(47, 74, 58, 0.24); (blur/coniferous)
     - glass_panel / badge / metrics / yandex: background: rgba(47, 74, 58, 0.01); (blur/transparent)
     - slider-arrow (dark button):             background: #19271E; (green/spruce) */
}
```

#### Прогрессивный блюр (`bg-blur/progressive-16_0`) — строго БЕЗ белой обводки
Размытие идёт снизу (`16px` при `y = 100%`) плавно в ноль к верхнему краю контейнера (`0px` при `y = 0%`). Применяется на: `cabin_90 > hero-cabin_information`, `card-infrastructure_object > object_description`, `card-document > card-content_blur`.

```css
.glass-progressive-16 {
  position: relative;
  border: none;
}
.glass-progressive-16::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: rgba(47, 74, 58, 0.01);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  mask-image: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%);
  -webkit-mask-image: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%);
  border-radius: inherit;
}
/* Весь контент внутри контейнера располагается на z-index: 1 */
```

#### Градиенты и фото-оверлеи (накладываются поверх `<img>` / `background-image`)
- **Hero главной (`main`):**
  ```css
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.22) 0%, rgba(0, 0, 0, 0.58) 100%);
  ```
- **Hero страницы домика (`cabin_90`):**
  ```css
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 56.25%, rgba(0, 0, 0, 0.58) 100%);
  ```
- **Карточка документа (`card-document`):**
  - `default` и `hover`:
    ```css
    background: linear-gradient(180deg, rgba(47, 74, 58, 0.01) 0%, #2F4A3A 100%);
    ```
  - `dimmed` (дополнительный слой затемнения поверх градиента и фото):
    ```css
    background: linear-gradient(0deg, rgba(0, 0, 0, 0.32), rgba(0, 0, 0, 0.32)),
                linear-gradient(180deg, rgba(47, 74, 58, 0.01) 0%, #2F4A3A 100%);
    ```
- **Фото-карточки (`card-cabin`, `card-infrastructure_object`, фон `section-culture_and_rules`):**
  ```css
  background: rgba(0, 0, 0, 0.32); /* blur/img-darker поверх фото */
  ```

#### Тени и свечения (Effect Styles)
| Стиль | CSS-рецепт | Где используется |
|---|---|---|
| `shadow/popup` | `box-shadow: 0 12px 32px 0 rgba(25, 39, 30, 0.14);` | Попапы `booking-calendar`, `booking-guests` |
| `shadow/document-card` | `box-shadow: 0 8px 18px -2px rgba(25, 39, 30, 0.13), -4px 2px 10px -1px rgba(25, 39, 30, 0.09);` | Карточки `card-document` в состояниях `default` и `dimmed` |
| `shadow/document-card-hover` | `box-shadow: 0 14px 26px -2px rgba(25, 39, 30, 0.20), 0 4px 12px 0 rgba(25, 39, 30, 0.10);` | Активная (поднятая) `card-document` в состоянии `hover` |
| `lighting-map_hover` | `filter: drop-shadow(0 0 32px rgba(255, 255, 255, 0.5));` | Ховер по объекту/маркеру на интерактивной карте |
| `lighting-map_active` | `filter: drop-shadow(0 0 32px rgba(255, 255, 255, 1));` | Выбранный объект/маркер на интерактивной карте |

---

## 3. Полный реестр компонентов и их состояний (`components-master_catalog`)

### Зона 01 / Бронирование (Booking System)

#### 1. `booking-search`
- **Варианты:** `viewport = 1440 | 768 | 360` × `state = default | dates_open | guests_open` (9 вариантов).
- **Структура (строго 3 элемента):** `booking_field` (`dates`) → `booking_field` (`guests`) → `button` (`accent-2`, «Подобрать домик →»).
- **Геометрия и адаптация:**
  - `1440px`: горизонтальный ряд по центру (`padding: 0 48px; gap: 12px; height: 60px`), пиллы `224×60px`, кнопка `225×60px`.
  - `768px`: вертикальная сборка шириной **`600px`** по центру (`padding: 0 16px; gap: 12px; height: 112px`): 1-я строка — 2 пилла по `278×56px` (`gap: 12px`), 2-я строка — кнопка на всю ширину `568×44px`.
  - `360px`: вертикальная сборка шириной `100%` (`360px`, `padding: 0 16px; gap: 8px; height: 90px`): 1-я строка — 2 пилла по `50%` (`160×44px`, `gap: 8px`), 2-я строка — кнопка на всю ширину `328×42px`.
- **Позиционирование попапов:** `overflow: visible` у родителя; попапы позиционируются абсолютно (`position: absolute`) без растягивания плашки:
  - `1440px`: открываются **вниз** (`top: calc(100% + 7px)`), `popup-calendar` выровнен по левому краю `booking_field-dates`, `popup-guests` — по левому краю `booking_field-guests`.
  - `768px` / `360px`: базово открываются **вверх** (`bottom: calc(100% + 8px)` на `768` / `+ 6px` на `360`), `popup-calendar` выровнен по левому краю, `popup-guests` — по правому краю.

#### 2. `booking_field`
- **Варианты:** `type = dates | guests` × `viewport = 1440 | 768 | 360` × `state = default | active` (12 вариантов).
- **Визуал:** `border-radius: 32px`, вертикальный flex (`label` сверху + `row-value` с текстом и иконкой шеврона `16px / 16px / 14px` справа).
  - `padding`: `12px 16px` (`1440`), `10px 16px` (`768`), `8px 16px` (`360`).
  - `state=default`: `background: #FFFFFF; border: 1px solid #FFFFFF`, label `#728479` (`label/*-small`), value `#19271E` (`p/*-small`), `chevron_down` (`theme=dark`, `#2F4A3A`).
  - `state=active`: сплошная заливка **`background: #728479` (`green/moss`)**, без обводки, label `#B4BEB8` (`green/soft_coniferous`), value `#FFFFFF`, **`chevron_up` (`theme=light`, `#FFFFFF`)**.

#### 3. `booking-calendar`
- **Варианты:** `stage = empty | start_selected | range_selected` × `viewport = 1440 | 768 | 360` (9 вариантов).
- **Карточка попапа:** `background: #FFFFFF; border: 1px solid #F4ECE7; box-shadow: shadow/popup;`
  - `1440px`: `w: 384px`, `padding: 24px`, `gap: 16px`, `border-radius: 24px`.
  - `768px`: `w: 356px`, `padding: 24px`, `gap: 14px`, `border-radius: 20px`.
  - `360px`: `w: 312px`, `padding: 16px`, `gap: 12px`, `border-radius: 20px`.
- **Внутренние блоки:**
  1. `mode_switch`: капсула `background: #F4ECE7; border-radius: 32px; padding: 0; gap: 4px;` с двумя равноширинными табами `tab-check_in` («Заезд» / «Заезд · 14 дек») и `tab-check_out` («Выезд» / «Выезд · 18 дек»). Активный таб: `background: #728479; color: #FFFFFF; border-radius: 32px; padding: 8px 12px;`. Неактивный: прозрачный фон, текст `#728479`.
  2. `month_header`: кнопки `nav-prev` / `nav-next` (`24×24px`, шеврон `16px`) + заголовок месяца (`Декабрь 2026`, `label/*-large`, `#19271E`). Всегда отображается **1 месяц**.
  3. `weekdays`: 7 колонок (`Пн`–`Вс`, `label/*-small`, `#728479`).
  4. `month_grid`: 7×5 (или 7×6) сетка ячеек `calendar-day` без зазоров (`gap: 0`).
  5. `selected_dates`: информационная строка снизу (`padding-top: 4px; gap: 8px`): 2 строки (`row-check_in`, `row-check_out`), в каждой — компонент `calendar-date_pill` + текстовое значение (`—` или `14 декабря 2026`, `p/*-small`, `#19271E`, `gap: 12px`).

#### 4. `calendar-day`
- **Варианты:** `state = default | today | disabled | hover | in_range | selected_start | selected_end | selected_single` × `viewport = 1440 | 768 | 360` (24 варианта).
- **Размеры и радиусы:** `48×48px` (`r: 12px`) на `1440`, `44×44px` (`r: 10px`) на `768`, `40×40px` (`r: 10px`) на `360`. Текст: `label/*-large`.
- **Состояния:**
  - `default`: прозрачный фон, текст `#19271E`.
  - `today`: прозрачный фон, текст `#19271E` + точка `today_dot` (`4×4px`, круг `#728479`, `bottom: 4px` по центру).
  - `disabled` (прошедшие даты): прозрачный фон, текст `#728479` (опционально `opacity: 0.45`, `pointer-events: none`).
  - `hover`: `background: #F4ECE7`, текст `#19271E`.
  - `in_range`: `background: #B4BEB8` (`green/soft_coniferous`), текст `#19271E`.
  - `selected_start` / `selected_end`: `background: #728479` (`green/moss`), текст `#FFFFFF`.
  - `selected_single` (если выбран один день, совпадающий с today): `background: #728479`, текст `#FFFFFF`, `today_dot` белый `#FFFFFF`.

#### 5. `calendar-date_pill`
- **Варианты:** `state = default | active` × `viewport = 1440 | 768 | 360` (6 вариантов).
- **Визуал:** `border-radius: 32px`, `padding`: `4px 12px` (`1440`/`768`), `3px 10px` (`360`), текст `label/*-small` («Дата заезда» / «Дата выезда»).
  - `default` (дата не выбрана): `background: transparent; border: 1px solid #728479; color: #728479`.
  - `active` (дата выбрана): `background: #728479; border: none; color: #FFFFFF`.

#### 6. `booking-guests`
- **Варианты:** `children = 0 | 2 | 2_age_picker` × `viewport = 1440 | 768 | 360` (9 вариантов).
- **Карточка попапа:** `background: #FFFFFF; border: 1px solid #F4ECE7; box-shadow: shadow/popup;`
  - `1440px`: `w: 360px`, `padding: 24px`, `gap: 16px`, `r: 24px`.
  - `768px`: `w: 336px`, `padding: 20px`, `gap: 14px`, `r: 20px`.
  - `360px`: `w: 312px`, `padding: 16px`, `gap: 12px`, `r: 20px`.
- **Строки счётчиков (`row-adults`, `row-children`, между ними `divider` `1px solid #F4ECE7`):**
  - Слева: `title` («Взрослые» / «Дети`, `label/*-large`, `#19271E`) + `subtitle` («От 18 лет» / «До 17 лет», `label/*-small`, `#728479`).
  - Справа: `stepper` (`gap: 12px`): круглые кнопки `−` и `+` (`32×32px` на `1440`, `28×28px` на `768/360`; `border-radius: 50%; border: 1px solid #728479; color: #728479`) и число (`label/*-large`, `#19271E`).
- **Блок возрастов детей (`children_ages`, показывается при `children > 0`, `gap: 8px`):**
  - Свёрнутая строка (`child_age-N`): пилл `background: #F4ECE7; border-radius: 32px; padding: 8px 14px;` — слева `Возраст ребёнка N` (`label/*-small`, `#728479`), справа текущее значение («5 лет» / «До 1 года», `p/*-small`, `#19271E`) + `chevron_down` (`14×14px`).
  - Раскрытое состояние (`child_age-picker_card` — **единое монолитное окошко без визуального разрыва**): `background: #F4ECE7; border-radius: 20px` (`18px` на `360`), `padding: 12px 14px` (`10px` на `360`), `gap: 12px` (`10px` на `360`):
    - Верхняя строка `child_age-header` (`Возраст ребёнка N` + значение + `chevron_up`);
    - Сетка `age_picker-grid`: подпись `Выберите возраст (лет)` (`label/*-small`, `#728479`) + 3 ряда по 6 кнопок (`<1`, `1`–`17`):
      - `1440px`: кнопки `42×41px`, `r: 12px`, `gap: 6px`.
      - `768px`: кнопки `39×38px`, `r: 12px`, `gap: 6px`.
      - `360px`: крупные квадратные touch-кнопки **`40×38px`**, `r: 12px`, `gap: 4px`.
      - Невыбранный чип: `background: #FFFFFF; color: #19271E`. Выбранный: `background: #728479; color: #FFFFFF`.

---

### Зона 02 / Навигация, бренд и контролы

#### 7. `navigation`
- **Варианты:** `viewport = 1440 | 768 | 360` × `state = open | closed` (6 вариантов).
- **Общие стили плашки:** `background: rgba(0, 0, 0, 0.32)` + `bg-blur/uniform-16` + `border: 1px solid rgba(255, 255, 255, 0.08)`, скругление только снизу **`border-radius: 0 0 12px 12px`**. Фиксирована сверху по центру (`position: fixed; top: 0`).
- **Состояние `open`:**
  - `1440px`: `menu-logo_links_and_booking` (`w: 936px`, `h: 87px`, `pad: 12px 24px`, `gap: 48px`): `logo` (`74×63`, light) + 3 ссылки (`Домики`, `Территория`, `Информация`, `label/1440-small`, `#FFFFFF`, активная — `#D6B9AA`) + `button` (`light`, `ЗАБРОНИРОВАТЬ →`).
  - `768px`: `w: 648px`, `h: 68px`, `pad: 8px 16px`, `gap: 24px`: `logo` (`56×48`) + 3 ссылки (`label/768-small`) + `button` (`tablet-light`). *(См. также замечание по `burger_menu` в Блоке 4.)*
  - `360px`: обёртка `pad: 0 16px`, плашка `w: 328px` (`100% - 32px`), `h: 54px`, `pad: 8px 12px 8px 8px`, `justify-content: space-between`: `logo` (`44×38`) слева, справа группа `actions` (`gap: 12px`): `button` (`mobile-light`, `134×25px`) + иконка `burger` (`25×25px`, light). Текстовые ссылки внутри `360` скрыты.
- **Состояние `closed` (свёрнутый островок при скролле):** внутри только иконка `chevron_down` (`theme=light`, `#FFFFFF`):
  - `1440px`: `150×30px`, `pad: 4px 64px`, иконка `20×20px`.
  - `768px`: `118×30px`, `pad: 4px 48px`, иконка `20×20px`.
  - `360px`: `66×30px`, `pad: 6px 24px`, иконка `16×16px`.

#### 8. `burger_menu`
- **Варианты:** `viewport = 360 | 768` × `state = closed | opened` (4 варианта).
- **`closed`:** триггер-иконка `burger` (`20×20px`, `#FFFFFF`).
- **`opened`:** полноэкранный оверлей:
  - `backdrop_blur_scrim`: `background: rgba(0,0,0,0.32)` + `bg-blur/uniform-16`.
  - `drawer_panel` справа: `background: #F4ECE7`, `border-radius: 32px 0 0 32px`, `justify-content: space-between`:
    - `360px`: ширина `296px`, `pad: 16px 24px 32px 24px`, `gap: 24px` в шапке.
    - `768px`: ширина `380px`, `pad: 24px 32px 32px 32px`, `gap: 32px` в шапке.
  - Состав: `drawer_header` (`TOTEM · ДИВНОМОРСКОЕ` + `close` dark `20×20`), `drawer_links` (`ДОМИКИ`, `ТЕРРИТОРИЯ`, `ИНФОРМАЦИЯ`, `gap: 16px`), `button` (`dark`, `width: 100%`, `ЗАБРОНИРОВАТЬ →`), `drawer_footer` (телефон `#706059`, адрес `#2F4A3A`, режим работы `#728479`).

#### 9. `button` (18 вариантов)
Все текстовые кнопки имеют `border-radius: 32px` (или `999px`), содержат текст (`label/*-small`) + стрелку `→` (`label/*-large`).
- **Размеры по адаптивам:**
  - `1440`: `pad: 8px 24px`, `gap: 12px`, `h: 42px` (`accent-2`: `40px`, в `booking-search`: `60px`).
  - `768`: `pad: 8px 16px`, `gap: 8px`, `h: 36px` (`accent-2`: `34px`, в `booking-search`: `44px`).
  - `360`: `pad: 4px 12px`, `gap: 8px`, `h: 25px` (`accent-2`: `23px`, в `booking-search`: `42px`).
- **Цветовые модификаторы:**
  - `light` (`default`): `background: transparent; border: 1px solid #FFFFFF; color: #FFFFFF`.
  - `dark` (`default`): `background: transparent; border: 1px solid #19271E; color: #19271E`.
  - `accent` (`default`): `background: #2F4A3A; border: 1px solid #2F4A3A; color: #FFFFFF`.
  - `accent-2` (`default`, для `booking-search`): `background: #D6B9AA; border: none; color: #19271E`.
  - `hover` (`1440`) / `active` (`768`, `360`): `background: #728479; border: 1px solid #728479; color: #FFFFFF`.
- **Слайдерные контролы в этом же сете:**
  - `slider-arrow_previous` / `slider-arrow_next`: круг `32×32px`, `background: #19271E` (или `blur/transparent` поверх фото в `base_element`), `bg-blur/uniform-16` + `badge/white-8`, белый шеврон `24×24px` (повёрнут на `±90°`).
  - `slider-pagination`: капсула `50×26px`, `r: 32px`, `background: #19271E` / `rgba(0,0,0,0.32)`, `bg-blur/uniform-16` + `badge/white-8`, текст `1 / 2` (`label/1440-small`, `#FFFFFF`).

#### 10. `logo`, `footer-info`, `footer`
- **`logo`:** `theme = light (#FFFFFF) | dark (#19271E)`, пропорция `125×106` (`~1.18:1`).
- **`footer-info`:** `viewport = desktop | 768 | 360`, заголовок `#728479` (`label/*-small`) + строки значений (`gap: 4px`).
- **`footer`:** `viewport = 1440 | 768 | 360`.
  - Фон корня: `#19271E`.
  - Верхняя белая карта `footer-contacts_and_navigation`: `#FFFFFF`, `border-radius: 0 0 32px 32px`, `padding`: `128px 32px 24px` (`1440`), `72px 16px 24px` (`768`), `48px 12px 24px` (`360`). Содержит:
    - `footer-cta_block`: H2 «Ждём вас на базе отдыха “Тотем”» (`#B4BEB8`, на `info360` `#2F4A3A`) + `button` (`dark`, `ВЫБРАТЬ ДОМИК →`);
    - `footer-brand_and_contacts`: `logo` (dark), телефон (`design-accent/*-contact`), email, 2 блока `footer-info` («Время работы», «Данные организации»), декор ветки сосны (`decor-pine_branch`);
    - `footer-section_navigation`: 4 ссылки (`домики`, `территория`, `документы`, `контакты`).
  - Нижняя тёмная часть `footer-wordmark_and_legal`: крупный вордмарк `ТОТЕМ` (`design-accent/*-wordmark`, `rgba(47, 74, 58, 0.24)`) + `footer-bottom_legal_bar` (`border-top: 1px solid #2F4A3A`): `© TOTEM, 2026`, `Дизайн и разработка - KUPTSOFT ATELIER`, `Политика обработки персональных данных`.

---

### Зона 03 / Заголовки и информационные плашки

#### 11. `heading`
- **Варианты:** `layout = split | stack` × `viewport = 1440 | 768 | 360` × `theme = dark | light` (12 вариантов).
- **Отступы:** `padding: 0` всегда, ширина `width: 100%`.
- **`split`:** 2 колонки (`50% / 50%`, `gap: 24px` на `1440/768`, `12px` на `360`; на `360` в большинстве секций используется `stack`).
- **`stack`:** вертикальная колонка, `gap: 24px` (`1440`), `16px` (`768`), `12px` (`360`).
- **Цвета:** `theme=dark` (на светлом фоне): H2 `#706059` (или `#2F4A3A` в `split`), описание `#2F4A3A`. `theme=light` (на тёмном/фото фоне): H2 `#FFFFFF`, описание `#B4BEB8`.

#### 12. `info_plate` (аккордеон правил)
- **Варианты:** `viewport = 1440 | 768 | 360` × `state = opened | closed` (6 вариантов).
- **Стили:** `background: rgba(47, 74, 58, 0.24)` + `bg-blur/uniform-16` + `border: 1px solid rgba(255, 255, 255, 0.08)`, `border-radius: 24px`.
- **Геометрия:** `padding`: `24px` (`1440`), `16px` (`768`/`360`); `gap`: `12px` (`1440`), `8px` (`768`/`360`).
- **Состав:** `rule_header` (`icon` `36px / 32px / 28px` + `rule_title` `label/*-large` `#FFFFFF` + `chevron_up` в `opened` / `chevron_down` в `closed`, цвет `#D6B9AA`, размер `20px / 18px / 16px`) + `rule_body` (`p/*-big`, `#B4BEB8`, скрыт в `closed`).

---

### Зона 04 / Карточки и контентные модули

#### 13. `card-cabin`
- **Варианты:** `viewport = desktop | 768 | 360` (3 варианта).
- **Контейнер:** `border-radius: 32px`, `padding: 16px` (`1440`), `8px` (`768`/`360`), фон — фото + `rgba(0,0,0,0.32)`, `justify-content: flex-end`.
- **Внутренняя `glass_panel`:** `border-radius: 24px`, `padding: 16px` (`1440`), `8px` (`768`/`360`), `background: rgba(47,74,58,0.01)` + `bg-blur/uniform-16` + `border: 1px solid rgba(255,255,255,0.08)`.
  - `title_and_specs`: H3 (`#F4ECE7`) + строка характеристик `specs_list` (`30 М² / до 3 гостей (2+1) / на базе 3 шт`).
  - `price_and_action`: на `1440` в одну строку (`space-between`), на `768`/`360` в столбец (`gap: 8px`, кнопка `width: 100%`). Цена `#FFFFFF` (`label/*-large`), кнопка `button` (`light`, `ПОДРОБНЕЕ →`).

#### 14. `card-document`
- **Варианты:** `state = default | hover | dimmed` × `viewport = 1440 | 768 | 360` (9 вариантов).
- **Строгие пропорции А4 (`1 : 1.414`):**
  - `1440px`: `280×396px`, `r: 24px`, `card-content_blur` `pad: 24px; gap: 12px`, кнопка круглая `40×40px` (`r: 50%`), иконка `22×22px`.
  - `768px`: `204×288px`, `r: 20px`, `card-content_blur` `pad: 14px; gap: 6px`, кнопка `32×32px`.
  - `360px`: `240×339px`, `r: 20px`, `card-content_blur` `pad: 16px; gap: 8px`, кнопка `36×36px`.
- **Слои карточки:**
  - Корневой фрейм: скан-подложка (`background-size: cover`) + линейный градиент `rgba(47,74,58,0.01) → #2F4A3A` + тень `shadow/document-card`.
  - Нижняя зона `card-content_blur`: `bg-blur/progressive-16_0` (БЕЗ белой обводки!). Внутри: `title-document` (`#FFFFFF`), `meta-document` (`p/*-small`, `#FFFFFF`), `card-footer` (`pages-count` `label/*-small` `#FFFFFF` + круглая кнопка `btn-open_document`).
- **Отличия состояний:**
  - `default`: тень `shadow/document-card`, кнопка прозрачная с обводкой `1px solid #FFFFFF`, внутри иконка **`arrow_curved` (`theme=light`, `#FFFFFF`)**.
  - `hover`: тень **`shadow/document-card-hover`**, кнопка залита сплошным белым **`background: #FFFFFF`**, внутри иконка **`arrow_straight` (`theme=dark`, `#19271E`)** (строго горизонтальная вправо `→`, без поворота контейнера).
  - `dimmed`: добавляется слой затемнения `rgba(0, 0, 0, 0.32)` поверх градиента и фото; кнопка и стрелка как в `default`.

#### 15. `card-infrastructure_object`
- **Варианты:** `viewport = desktop | 360` (на `768` используется пропорциональная адаптация `desktop` внутри bento-сетки).
- **Структура (едина на всех адаптивах, для безопасных overrides):**
  - Корневой фрейм: `border-radius: 32px`, `padding: 0`, фон = фото + `rgba(0,0,0,0.32)`, `display: flex; flex-direction: column; justify-content: space-between;`.
  - Верхний блок (опциональный): `card-badge_container` (`pad: 24px` на `1440`, `16px` на `360`) → `badge` (`r: 24px / 16px`, `pad: 16px / 12px`, `gap: 4px`, `bg-blur/uniform-16` + `badge/white-8`): `badge_value` (`label/*-accent`, `#D6B9AA`) + `badge_caption` (`label/*-small`, `#FFFFFF`).
  - Нижний блок: `object_description` (`flex: 1; width: 100%; justify-content: flex-end;`, `pad: 24px / 16px`, `gap: 12px / 4px`, `bg-blur/progressive-16_0` БЕЗ обводки): `heading_h3` (`#FFFFFF`) + `description_p` (`p/*-big`, `#FFFFFF`).

#### 16. `card-metric`
- **Варианты:** `viewport = desktop | 768 | 360`.
- **Стили:** `background: #2F4A3A`, `border-radius: 32px`, `padding: 24px` (`1440`), `16px` (`768`/`360`).
- **Адаптация:** на `1440`/`768` — `top_block` (вертикальный: `label` `#FFFFFF` + `value` `label/*-accent` `#D6B9AA`) прижат вверх, `description_p` (`#FFFFFF`) вниз (`space-between`); на `360` — компактная карточка `h: 115px`, где `label` и `value` стоят горизонтально (`gap: 16px`), а описание снизу.

#### 17. `base_element`
- **Варианты:** `viewport = 1440 | 768 | 360` × `theme = dark | light` (6 вариантов).
- **Адаптация сетки:**
  - `1440px`: 2 равные колонки (`grid 1fr 1fr`, `gap: 24px`, `h: 470–481px`, `border-radius: 0 32px 32px 0` — прижата к левому краю).
  - `768px`: горизонтальный flex (`photo_box` ~50% + текст ~50%): `dark` `border-radius: 0 32px 32px 0`, `light` `border-radius: 18px`.
  - `360px`: вертикальный стек (`photo_box` сверху `h: 260px` / `232px` + текстовый блок снизу, `border-radius: 32px` для `dark` и `18px` для `light`).
- **Темы:**
  - `theme=dark` (страница `/territory/`): фон `#2F4A3A`, в `photo_box` — слайдер фото (стрелки + `1 / N`) + внизу **2 стеклянные метрики** `key_metrics` (`bg-blur/uniform-16` + `badge/white-8`, текст `#FFFFFF`/`#D6B9AA`), справа — заголовок `#FFFFFF`, описание `#B4BEB8`, блок условий `terms_of_use` (разделитель `#728479`/`#B4BEB8`, иконка + подзаголовок + текст).
  - `theme=light` (страница `/domiki/[slug]/`, комнаты): фон `#F4ECE7`, в `photo_box` — слайдер фото (либо плашка `notice-photo_unavailable`: «Фото кухни пока недоступно», если фото нет), справа — заголовок комнаты (`h3`, `#706059`, нижняя граница `#B4BEB8`) и вертикальный список характеристик `list-room_features` (строки `icon` `theme=dark` + текст `p/*-big`, `gap: 16px`).

#### 18. `pagination` *(ОБНОВЛЕНО в последних ручных правках)*
- **Компонент:** горизонтальный контейнер `height: 8px; gap: 8px; justify-content: center; align-items: center;`.
- **Индикаторы (`border-radius: 999px`):**
  - Активный слайд (`indicator-active`): `width: 24px; height: 8px;` — **`background: #728479` (`green/moss`)**.
  - Неактивные слайды (`indicator`): `width: 4px; height: 8px;` — **`background: #B4BEB8` (`green/soft_coniferous`)**.
- **Где используется:**
  1. `territory-360` → `section_04-nearby_places` (`locations-slider_with_pagination`, `gap: 16px` под треком карточек).
  2. `information-360` → `section-documents` (`locations-pagination`, `gap: 16px` под `slider-document_cards`).

---

### Зона 05 / Интерактивная карта и иконки

#### 19. Компоненты карты (`map`, `map-marker`, `map-entry_badge`, `map-list_item`, `map-popup`, `map-point`)
- **`map`:** `viewport = 1440_plus (880×680) | 768 (424×328) | 360 (360×278)`. Вся графика схемы строго переведена на 8 базовых цветов палитры (никаких сторонних цветов). Содержит 14 интерактивных объектов (8 домиков + бассейн + баня + 2 парковки + персонал + бейдж въезда).
- **`map-entry_badge`:** пилл «Въезд» (`r: 999px`, `pad: 4px 12px`, `gap: 4px`, `background: #2F4A3A` + `rgba(0,0,0,0.32)`, `border: 1.25px solid #D6B9AA`, иконка `map_entry` `20px`, текст `#F4ECE7`).
- **`map-marker`:** круг `33×33px` (`34px` на карте `1440`, `28px` на `768`, `26px` на `360`), внутри либо цифра площади (`90`/`65`/`50`/`30`), либо иконка (`pool_included`, `banya_steam`, `parking_included`, `map_gear`):
  - `role=list_elem, state=default`: `bg: #728479`, `border-in: 1.5px #B4BEB8`, текст `#FFFFFF`.
  - `role=list_elem, state=hover`: `bg: #B4BEB8`, `border-in: 1.5px #FFFFFF`, текст `#FFFFFF`.
  - `role=list_elem, state=active`: `bg: #D6B9AA`, `border-in: 1.5px #D6B9AA`, текст `#FFFFFF`.
  - `role=map-marker, state=hover`: `bg: #B4BEB8`, `border-in: 1.5px #FFFFFF`, внешнее кольцо `2px solid #B4BEB8` + `lighting-map_hover`.
  - `role=map-marker, state=active`: `bg: #FFFFFF`, текст/иконка `#19271E`, внешнее кольцо `4px solid #FFFFFF` + `lighting-map_active`.
- **`map-list_item`:** `viewport = 1440_plus (h: 59px, pad: 8px 12px) | 360 (h: 41px, pad: 4px 12px)` × `state = default | hover (только 1440+) | active`, `r: 24px`, `gap: 12px`.
  - `default`: `bg: rgba(47,74,58,0.24)`, заголовок `#FFFFFF`, подзаголовок `#B4BEB8`, справа `→` (`#728479`).
  - `hover` (`1440+`): `bg: #2F4A3A`, маркер переходит в `hover`.
  - `active`: на `1440+` `bg: #728479`, подзаголовок `#F4ECE7`, справа текст **`выбрано`** (`#FFFFFF`); на `360` `bg: #2F4A3A`, справа **`выбрано`** (`#D6B9AA`), маркер переходит в `active` (`#D6B9AA`).
- **`map-popup`:** `viewport = 1440 (w: 288, pad: 16, gap: 12) | 768 (w: 248, pad: 12, gap: 12) | 360 (w: 236, pad: 8, gap: 8)`. `background: #F4ECE7; border-radius: 24px`. Содержит: `title` (`#706059`) + `close_icon` (`16×16`), `summary` (`#2F4A3A`), `price` (`#728479`), `button` (`dark`, `width: 100%`, `ПОДРОБНЕЕ →`).
- **`map-point`:** компактная типографическая легенда (`01 ДОМИКИ / 8 частных пространств`) на `desktop / 768 / 360`.

#### 20. Единая библиотека иконок (`icon` — 58 вариантов, 31 уникальный `icon_type`)
Все контуры переведены в кривые (outlined SVG, пропорционально масштабируются через `viewBox="0 0 48 48"`, `burger` — `27×27`).
- **Многоцветные `forest_style` (`theme = light | dark`):** `forest_clock`, `closed_territory`, `water_safety`, `fire_safety`, `no_smoking`, `pets_and_care`, `banya_steam`, `guests`, `price_ruble`, `pool_included`, `parking_included`, `map_gear`, `map_cabin`, `map_entry`.
- **Интерьерные / удобства домика (`theme = dark`):** `bedroom`, `shower`, `kitchen`, `terrace`, `grill`, `air_conditioner`, `washer`, `television`, `dishwasher`, `refrigerator`, `tableware`, `stairs`, `bench`, `forest`, `toilet`.
- **UI-контролы:** `close` (`light | dark`), `chevron_down` (`light | brand | dark`), `chevron_up` (`light | brand | dark`), `burger` (`light | dark`), `arrow_curved` (`light | dark`, 2 слоя: `arrow_tail` + `arrow_head`), `arrow_straight` (`light | dark`, 2 слоя: `arrow_tail` + `arrow_head`), `star_fill` (`external`, `#FFCE46`).

---

## 4. Механика интерактивных узлов (поведение в браузере взамен заглушек)

### 4.1. Плашка бронирования (`booking-search`), `booking-calendar` и `booking-guests`

1. **Открытие, закрытие и авто-флип направления:**
   - Клик по `booking_field-dates` переводит его в `state=active` (заливка `#728479`, шеврон вверх), закрывает `popup-guests` (если был открыт) и открывает `popup-calendar`. Аналогично для `booking_field-guests`.
   - Повторный клик по активному пиллу, клик вне плашки (`pointerdown` outside) или клавиша `Escape` закрывают активный попап **с сохранением всех уже выбранных дат и гостей**.
   - **Динамический авто-флип:** при открытии вычислять `getBoundingClientRect()` пилла относительно viewport:
     - На `>= 1024px`: базовое открытие **вниз** (`top: calc(100% + 7px)`). Если снизу не хватает места (`window.innerHeight - rect.bottom < popupHeight + 16`), открывать **вверх** (`bottom: calc(100% + 7px)`).
     - На `< 1024px`: базовое открытие **вверх** (`bottom: calc(100% + 8px)`), при нехватке места сверху — флип **вниз**.
   - Выравнивание по горизонтали: `popup-calendar` по левому краю пилла дат, `popup-guests` — по левому краю пилла гостей на `1440` и по правому краю на `768`/`360` (с clamping внутри viewport `>= 12px` от краёв экрана).

2. **Логика выбора диапазона в `booking-calendar`:**
   - Состояние: `{ mode: 'checkIn' | 'checkOut', checkIn: Date | null, checkOut: Date | null, viewMonth: { year, month } }`.
   - Прошедшие дни (`date < today`) всегда `disabled` и некликабельны; `nav-prev` блокируется на текущем месяце. Сегодняшний день всегда отмечен точкой `today_dot`.
   - **Базовый сценарий:** при открытии (если `checkIn` пуст) активен таб `Заезд`. Клик по дате фиксирует `checkIn`, подсвечивает ячейку `selected_start`, переводит нижний `calendar-date_pill` (`check_in`) в `active`, выводит дату («14 декабря 2026») и **автоматически переключает `mode` на `checkOut`**. При наведении на последующие даты отображается превью диапазона (`in_range`). Клик по второй дате (`> checkIn`) фиксирует `checkOut`, простраивает диапазон `selected_start` → `in_range` → `selected_end` и активирует второй `calendar-date_pill`.
   - **Сценарий «сначала выезд»:** пользователь может вручную кликнуть таб `Выезд`, выбрать дату выезда и закрыть календарь — `checkOut` сохраняется; при повторном открытии активен выбор `Заезд` (даты `< checkOut`).
   - **Сценарий перезаписи (сброса):** если диапазон уже выбран (например, 14–18 дек), пользователь открывает календарь в режиме `Заезд` и кликает на `18` или любую дату `>= checkOut` — старая `checkOut` сбрасывается в `null`, новая дата становится `checkIn`, а `mode` автоматически переключается на `checkOut`. Аналогично, если в режиме `Выезд` кликнуть дату `<= checkIn`, старый `checkIn` сбрасывается, дата становится `checkIn`, режим остаётся `checkOut`.
   - **Формат значения в пилле `booking_field-dates`:** если ничего не выбрано — «Выбрать даты»; если выбран только заезд — «14 дек — …»; если диапазон — «14 дек — 18 дек».

3. **Логика `booking-guests` (взрослые, дети, возрасты):**
   - Состояние: `{ adults: number, childrenAges: Array<number | null> }` (по умолчанию `adults = 2`, `childrenAges = []`).
   - Лимиты: `adults` — от `1` до `6` (максимальная вместимость самого большого коттеджа 90 м²; конфигурируется из `booking.limits`), `children` — от `0` до `4` (при условии `adults + children <= maxTotalGuests`). При достижении min/max кнопка `−` или `+` получает `disabled` (`opacity: 0.35`, `pointer-events: none`).
   - При нажатии `+` у «Детей» в `childrenAges` добавляется элемент (по умолчанию `null` или `0` / «Указать возраст», либо открывается сразу `child_age-picker_card` для нового ребёнка). При `−` удаляется последний ребёнок.
   - Клик по строке `child_age-N` плавно раскрывает её в единую монолитную карточку `child_age-picker_card` (одновременно раскрыт не более 1 пикер; шеврон поворачивается вверх). Клик по чипу `<1` (`0`) или `1`–`17` сохраняет возраст, подсвечивает чип `#728479`, обновляет подпись («До 1 года», «1 год», «2–4 года», «5–17 лет») и сворачивает сетку.
   - **Формат значения в пилле `booking_field-guests`:** корректное склонение на русском — «2 взрослых», «1 взрослый», «2 взрослых, 1 ребёнок», «2 взрослых, 2 детей».

4. **Переход к бронированию (хук под Bnovo):**
   - Клик по «Подобрать домик →» вызывает единую функцию-хук `onBookingSearchSubmit({ checkIn, checkOut, adults, childrenAges })` (в дальнейшем сформирует URL Bnovo с датами/гостями; если даты не выбраны — сначала открывает `popup-calendar` и подсвечивает его, либо уводит на общий модуль Bnovo).
   - На страницах домиков `/domiki/[slug]/` кнопка «ЗАБРОНИРОВАТЬ →» вызывает `onCabinBookClick(cabin.bnovoRoomId)` (в дальнейшем редирект на Bnovo с GET-параметром `onlyrooms=<bnovoRoomId>`).

### 4.2. Секция документов (`section-documents`): веер на десктопе/планшете и карусель с пагинацией на мобилке

- **Desktop (`>= 1024px`) и Tablet (`640px – 1023px`) — веер внахлёст:**
  - В состоянии покоя **все 4 карточки находятся в `state=default`** (никаких заранее подсвеченных карточек).
  - Карточки перекрывают друг друга (`~48px` нахлёст на `1440`, `~46px` на `768`) с симметричным веером:
    - `1440px` (`grid-document_cards` `1376×464px`): карточка 1 (`rot: -6deg`, `y: +14px`), карточка 2 (`rot: -2deg`, `y: 0`), карточка 3 (`rot: +2deg`, `y: 0`), карточка 4 (`rot: +6deg`, `y: +14px`). *(В Figma положительный `rotation` = против часовой стрелки, поэтому в CSS `rotate()` знак инвертируется: слева направо веер раскрывается дугой `-6deg`, `-2deg`, `+2deg`, `+6deg`.)*
    - `768px` (`736×344px`): дуга `-5deg`, `-1.5deg`, `+1.5deg`, `+5deg`, перепад `y: +12px` на крайних.
  - **Hover / Focus-visible логика (Desktop, `@media (hover: hover)`):**
    - Наведённая карточка переходит в **`state=hover`**: выравнивается в `rotate(0deg)`, увеличивается `scale(1.05)` (`280×396 → 294×416`), приподнимается (`translateY(-12px)`), получает `z-index: 10`, усиленную тень `shadow/document-card-hover`, круглая кнопка заливается `#FFFFFF`, а стрелка плавно сменяется с `arrow_curved` (белая) на прямую горизонтальную `arrow_straight` (`#19271E`).
    - **Все остальные 3 карточки** одновременно переходят в **`state=dimmed`**: добавляется затемняющий слой `rgba(0,0,0,0.32)` поверх фото/градиента (сама активная карточка яркость не меняет!), уменьшаются `scale(0.94)` (`263×372`), опускаются на `+14px…+20px`, усиливают наклон (`±7deg` / `±3deg`) и чуть расступаются/кучкуются плотнее вокруг активной карточки, освобождая ей пространство.
    - Переходы: `transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, opacity 0.25s ease`.
  - Клик по карточке открывает PDF-документ в новой вкладке (`target="_blank" rel="noopener"`).
- **Mobile (`< 640px`) — горизонтальная карусель + обновлённая `pagination`:**
  - Веер полностью отключается (`transform: none`), карточки `240×339px` выстраиваются в `slider-document_cards`: `display: flex; gap: 12px; padding: 0 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none;`, у каждой карточки `flex: 0 0 240px; scroll-snap-align: center;`.
  - Строго под каруселью (`margin-top: 16px`) по центру выводится компонент **`pagination`** (4 индикатора: активный `24×8px` **`#728479`**, неактивные `4×8px` **`#B4BEB8`**, `gap: 8px`).
  - При скролле/свайпе активный индекс отслеживается через `IntersectionObserver` (или расчёт ближайшей карточки к центру трека) и плавно переводит класс `.is-active` (`transition: width 0.25s ease, background-color 0.25s ease`). Клик/тап по точке пагинации плавно скроллит (`scrollIntoView({ inline: 'center', behavior: 'smooth' })`) к нужной карточке.
  - Точно такая же механика карусели + `pagination` работает в `territory-360` (`section_04-nearby_places`, карточки `296×300px`, `padding: 0 16px; gap: 12px`).

### 4.3. Интерактивная карта территории (`map`, `map-list_item`, `map-popup`)

- **Двусторонняя синхронизация:** 8 пунктов списка `map-list_item` связаны с 14 объектами на карте (один пункт списка может подсвечивать сразу группу объектов: `cabin-50` → 3 домика, `cabin-30` → 3 домика, `parking` → 2 зоны парковки).
- **Hover (Desktop):** наведение на пункт списка или на пин/объект карты синхронно переводит оба элемента в `state=hover` (маркер на карте получает `2px` внешнее кольцо `#B4BEB8` + `filter: drop-shadow(0 0 32px rgba(255,255,255,0.5))`, пункт списка — фон `#2F4A3A`).
- **Click / Tap (Active + `map-popup`):**
  - Клик по пину или пункту списка переводит выбранный объект (или всю его группу) в `state=active` (пин становится белым `#FFFFFF` с тёмным символом `#19271E`, внешним кольцом `4px #FFFFFF` и свечением `drop-shadow(0 0 32px #FFFFFF)`, строка списка — активной с текстом `выбрано`) и открывает **`map-popup`**.
  - Позиционирование `map-popup`: рядом с активным пином (с авто-сдвигом, чтобы не выходить за границы контейнера карты; на `360px` — аккуратно в нижней/верхней свободной зоне карты поверх схемы).
  - Закрытие `map-popup`: клик по `close_icon`, повторный клик по активному пину, клик по пустому фону карты или `Escape` (снимает `active`-состояние).
  - Кнопка `ПОДРОБНЕЕ →` в `map-popup`: для домиков ведёт на `/domiki/[slug]/`, для объектов инфраструктуры — на `/territory/#<elementId>` (либо плавный скролл к карточке, если пользователь уже на `/territory/`).

### 4.4. Плавающая навигация (`navigation`) и мобильное `burger_menu`

- **Сворачивание `navigation` при скролле (`open` ↔ `closed`):**
  - На самом верху страницы (`scrollY < 120px`) шапка всегда в `state=open`.
  - При прокрутке вниз ниже порога (`scrollY >= 120px`, дельта вниз `> 12px`) шапка плавно сворачивается в компактный верхний островок `state=closed` (`150×30 / 118×30 / 66×30`, только `chevron_down`), освобождая экран.
  - Клик по островку `closed` принудительно раскрывает `state=open`; возврат к верху страницы также раскрывает `open`. Пока открыто `burger_menu` или попап бронирования, сворачивание заблокировано.
- **Мобильное `burger_menu`:**
  - В `navigation` на `360px` (`< 640px`) показана иконка `burger` справа от кнопки `ЗАБРОНИРОВАТЬ →` (на `768px` в актуальном `navigation` 3 ссылки помещаются в строку, поэтому на `640–1023px` используем инлайн-ссылки в шапке, а на `< 640px` — бургер; при необходимости сужения `drawer_panel` под планшет его ширина `380px`, на мобилке `296px`).
  - При открытии: выезд `drawer_panel` справа (`translateX(100%) → translateX(0)`, `0.35s cubic-bezier(0.22, 1, 0.36, 1)`), появление `backdrop_blur_scrim` (`blur(16px)`), блокировка скролла `body` (и пауза Lenis, если используется), trap фокуса внутри drawer.
  - Закрытие: кнопка `close`, клик по scrim, клик по любой ссылке/кнопке внутри меню, клавиша `Escape`.

### 4.5. Прочие интерактивные узлы

- **Аккордеон правил (`info_plate`):** клик по `rule_header` переключает `opened ↔ closed` (по умолчанию открыт 2-й пункт «Режим тишины 22:00 — 10:00», остальные закрыты), иконка шеврона плавно переворачивается на `180°`, `rule_body` раскрывается через `grid-template-rows: 0fr → 1fr`.
- **Фото-слайдер внутри `base_element`:** переключение фото по стрелкам `previous`/`next` + свайп на touch-устройствах, обновление счётчика `1 / N` в `slider-pagination`.

---

## 5. Единая контентная модель (схема данных под будущую админку и Bnovo)

Абсолютно все тексты, числа, ссылки, списки удобств, координаты карты, PDF-документы и фотографии (включая `alt`) должны читаться из единого типизированного объекта `SiteContent` (например, `src/data/site-content.json`). В макете выявлено расхождение адреса (`ул. Ленина, 71Б` на главной/территории и `ул. Ленина, 71а` на `information`) — **в данных должно быть одно каноничное поле `site.address`**, чтобы правка в админке обновляла адрес везде.

### 5.1. Полная TypeScript-схема объекта данных

```ts
export interface MediaAsset {
  src: string;
  alt: string;
}

export interface SiteContent {
  /** Глобальные настройки бренда, контактов и реквизитов (используются в Header, Burger, Footer, /information/) */
  site: {
    brand: string;                  // "ТОТЕМ"
    brandLatin: string;             // "TOTEM"
    brandLocationTag: string;       // "TOTEM · ДИВНОМОРСКОЕ" (шапка burger_menu)
    phoneDisplay: string;           // "+7 (928) 662-45-22" (или "8 (928) 662-45-22")
    phoneHref: string;              // "tel:+79286624522"
    email: string;                  // "domikitotem@mail.ru"
    responseTimeHint: string;       // "ответим в течение 5 минут"
    addressShort: string;           // "ул. Ленина, 71Б, с. Дивноморское"
    addressFull: string;            // "Краснодарский край, г. Геленджик, с. Дивноморское, ул. Ленина, 71Б"
    workingHoursFooter: string;     // "пн-пт 09:00 - 20:00"
    adminHours: string;             // "Администратор на связи 24/7"
    checkInOutHours: string;        // "Заезд с 14:00, выезд до 12:00"
    receptionShort: string;         // "Администратор 24/7 · Заезд с 14:00"
    messengers: {
      telegramUrl: string;
      whatsappUrl: string;
    };
    legal: {
      owner: string;                // "ИП Каурцева А.А"
      inn: string;                  // "250813525925"
      ogrnip?: string;              // "324237500056818"
      copyright: string;            // "© TOTEM, 2026"
      studioCredit: string;         // "Дизайн и разработка - KUPTSOFT ATELIER"
      studioUrl?: string;
      privacyPolicyUrl: string;     // ссылка на PDF или /information/#documents
    };
    navigation: Array<{
      id: 'cabins' | 'territory' | 'information';
      label: string;                // "Домики", "Территория", "Информация"
      href: string;                 // "/#cabins", "/territory/", "/information/"
    }>;
    footerLinks: Array<{
      label: string;                // "домики", "территория", "документы", "контакты"
      href: string;                 // "/#cabins", "/territory/", "/information/#documents", "/information/#contacts"
    }>;
    footerCta: {
      title: string;                // "Ждём вас на базе отдыха “Тотем”"
      buttonLabel: string;          // "ВЫБРАТЬ ДОМИК"
    };
    yandex: {
      rating: string;               // "5.0"
      reviewsCountLabel: string;    // "156 отзывов"
      mapsPlaceUrl: string;         // ссылка при клике на плашку yandex-rating
      mapEmbedUrl: string;          // iframe/виджет Яндекс.Карты на /information/
      reviewsEmbedUrl: string;      // iframe отзывов Яндекс.Карт на /information/
      lat: number;                  // 44.512348
      lng: number;                  // 38.13617
    };
    decorImages: {
      pineBranchCabins: MediaAsset; // декор ветки сосны в bento домиков
      pineBranchFooter: MediaAsset; // декор ветки сосны в футере
    };
  };

  /** Настройки виджета поиска и заготовка под интеграцию Bnovo (следующий этап) */
  booking: {
    bnovo: {
      enabled: boolean;
      uid: string;                  // ID аккаунта Bnovo
      bookingBaseUrl: string;       // базовый URL модуля бронирования Bnovo
      lang: 'ru' | 'en';
      openInNewTab: boolean;
      /** Имена GET-параметров Bnovo: dfrom, dto, adults, children, onlyrooms */
    };
    limits: {
      minAdults: number;            // 1
      maxAdults: number;            // 6
      defaultAdults: number;        // 2
      maxChildren: number;          // 4
      maxTotalGuests: number;       // 6
      maxChildAge: number;          // 17
    };
    labels: {
      datesLabel: string;           // "Заезд — выезд"
      datesPlaceholder: string;     // "Выбрать даты"
      guestsLabel: string;          // "Гости"
      submitButton: string;         // "Подобрать домик"
      cabinBookButton: string;      // "ЗАБРОНИРОВАТЬ"
    };
  };

  /** Единый блок «Культура отдыха и правила проживания» (переиспользуется на /territory/ и /domiki/[slug]/) */
  cultureAndRules: {
    headingLines: [string, string]; // ["КУЛЬТУРА ОТДЫХА", "И ПРАВИЛА ПРОЖИВАНИЯ"]
    description: string;
    ctaLabel: string;               // "ПОКАЗАТЬ НАЛИЧИЕ"
    backgroundImage: MediaAsset;
    rules: Array<{
      id: string;
      icon: IconType;               // "forest_clock" | "closed_territory" | "no_smoking" | "pets_and_care" | ...
      title: string;
      body: string;
      defaultOpen?: boolean;        // true у "quiet-hours"
    }>;
  };

  /** Главная страница (/) */
  homePage: {
    hero: {
      title: string;                // "База отдыха в бору Дивноморского:\nдомики, баня, мангалы, тёплый бассейн"
      description: string;          // "База отдыха «Тотем» : 8 домиков в сосновом лесу от 5 000 ₽/сутки. 15 минут пешком до Чёрного моря."
      backgroundImage: MediaAsset;
    };
    cabinsSection: {
      headingLines: [string, string]; // ["ДОМИКИ В СОСНОВОМ ЛЕСУ.", "ВАШ РИТМ ТИШИНЫ."]
      description: string;
      counterNumber: string;        // "08"
      counterLabel: string;         // "ДОМИКОВ.\nНИЧЕГО ЛИШНЕГО."
      counterText: string;          // "Закрытая территория 60 соток только для гостей — без шума, посторонних и суеты."
    };
    infrastructureSection: {
      headingLines: [string, string]; // ["БАССЕЙН, БАНЯ И ВРЕМЯ", "БЕЗ СПЕШКИ."]
      description: string;
      cards: InfraObjectCard[];     // 4 карточки (pool с badge, banya, bbq, forest без badge)
      metricCard: MetricCardData;   // { label: "ДО МОРЯ", value: "1.4 км", description: "15 минут пешком до Центрального галечного пляжа" }
      closingTag: string;           // "ЛЕС. МОРЕ. ТЁПЛЫЕ ВЕЧЕРА."
      closingText: string;          // "Всё нужное для тихого семейного отдыха в Дивноморском."
    };
  };

  /** Каталог домиков — единый источник для Bento на главной, карты, related-блока и страниц /domiki/[slug]/ */
  cabins: Array<{
    id: string;                     // "cabin-90" | "cabin-65" | "cabin-50" | "cabin-30"
    slug: string;                   // "domik-90" | "domik-65" | "domik-50" | "domik-30"
    bnovoRoomId: string;            // ПОЛЕ ПОД BNOVO: ID категории номера для GET-параметра ?onlyrooms=...
    badgeNumber: string;            // "90" | "65" | "50" | "30"
    title: string;                  // "ДОМИК 90 М²"
    cardTitle: string;              // "ДОМИК 90 М² · для компаний" / "ДОМИК-СТУДИЯ 30 М² · для пар"
    capacityLabel: string;          // "2 этажа · до 6 гостей"
    areaSqm: number;                // 90 | 65 | 50 | 30
    countOnSite: number;            // 1 | 1 | 3 | 3
    specsParts: string[];           // ["90 М²", "2 этажа · до 6 гостей", "на базе 1 шт"]
    priceFromRub: number;           // 10000 | 7000 | 6000 | 5000
    priceLabel: string;             // "ОТ 10 000 ₽ / НОЧЬ"
    cardImage: MediaAsset;          // фото в карточке card-cabin
    heroImage: MediaAsset;          // фото на Hero страницы домика
    mapListTitle: string;           // "ДОМИК 90 М² · ФЛАГМАН"
    mapListSubtitle: string;        // "2 этажа · до 6 гостей · от 10 000 ₽"
    mapPopupSummary: string;        // "2 этажа · 4+2 гостей · 2 спальни · кухня-гостиная · мангальная зона"
    mapObjectIds: string[];         // ["object-cabin_90_flagship"] или 3 ID для 50/30
    /** Секция «Что есть в домике» (условный рендеринг) */
    amenities?: Array<{
      icon: IconType;               // "bedroom" | "shower" | "kitchen" | "terrace" | "grill" | "air_conditioner" | "washer" | "television"
      label: string;                // "2 спальни", "2 душа", ...
    }>;
    /** Секция «Подробнее о домике» — карточки комнат base_element (theme=light) */
    roomsSectionHeading?: string;   // "ПОДРОБНЕЕ О ДОМИКЕ"
    rooms?: Array<{
      id: string;                   // "bedrooms" | "kitchen" | "bathrooms" | "terrace"
      title: string;                // "Спальни", "Кухня", "Санузлы", "Терраса и территория"
      photos: MediaAsset[];         // может быть пустым [] → показывается emptyPhotoText
      emptyPhotoText?: string;      // например "Фото кухни пока недоступно"
      features: Array<{
        icon: IconType;             // "bedroom" | "stairs" | "kitchen" | "refrigerator" | "dishwasher" | "tableware" | "toilet" | "shower" | "washer" | "terrace" | "grill" | "pool_included" | "parking_included"
        text: string;
      }>;
    }>;
    seo: PageSeo;
  }>;

  /** Страница «Территория» (/territory/) */
  territoryPage: {
    hero: {
      titleLines: [string, string]; // ["ЗАКРЫТАЯ БАЗА В СОСНОВОМ БОРУ:", "СПОКОЙНЫЙ ОТДЫХ В ДИВНОМОРСКОМ"]
      description: string;
      ctaLabel: string;             // "ВЫБРАТЬ ДОМИК НА ДАТЫ"
      illustration: MediaAsset;
    };
    elementsSection: {
      headingLines: [string, string]; // ["ИНФРАСТРУКТУРА И СЕРВИС", "БАЗЫ ОТДЫХА"]
      description: string;
      ctaMidLabel: string;          // "ВЫБРАТЬ ДОМИК У БАССЕЙНА И БАНИ" (после 3-й карточки)
      ctaEndLabel: string;          // "ПРОВЕРИТЬ СВОБОДНЫЕ ДАТЫ" (после 5-й карточки)
      /** Актуально 5 элементов base_element (theme=dark), у каждого 2 стеклянные метрики */
      elements: Array<{
        id: string;                 // "heated-pool" | "wood-sauna" | "bbq-areas" | "parking-safety" | "outdoor-leisure"
        title: string;
        description: string;
        termsTitle: string;         // "ДЛЯ ГОСТЕЙ" | "ЧТО ВКЛЮЧЕНО" | "ЧТО ВЗЯТЬ С СОБОЙ" | "КРУГЛОСУТОЧНО" | "ДО ПЛЯЖА"
        termsIcon: IconType;
        termsBody: string;
        photos: MediaAsset[];
        metrics?: Array<{ value: string; label: string }>; // 0–2 плашки поверх фото
        mapObjectIds?: string[];
      }>;
    };
    nearbySection: {
      headingLines: [string, string]; // ["ЧТО РЯДОМ С БАЗОЙ:", "МОРЕ, БОР И ГЕЛЕНДЖИК"]
      description: string;
      cards: InfraObjectCard[];     // 4 карточки (Центральный пляж с badge "Море / 15 МИН ПЕШКОМ", Джанхот, Геленджик, Лесные тропы)
      metricCard: MetricCardData;   // "ДО МОРЯ / 1.4 км / 15 минут пешком по прямой дороге до Центрального пляжа"
      closingTag: string;           // "МОРЕ. ЛЕС. ГОРЫ."
      closingText: string;          // "Всё рядом с домом."
      ctaLabel: string;             // "ПРОВЕРИТЬ СВОБОДНЫЕ ДАТЫ В ДИВНОМОРСКОМ"
    };
    seo: PageSeo;
  };

  /** Страница «Информация» (/information/) */
  informationPage: {
    contactsHeading: string;        // "Контакты"
    documentsHeading: string;       // "Документы"
    reviewsHeading: string;         // "Отзывы"
    documents: Array<{
      id: string;                   // "public-offer" | "privacy-policy" | "house-rules" | "data-consent"
      title: string;                // "Договор публичной оферты на оказание гостиничных услуг" и т.д.
      meta: string;                 // "Редакция от 01.12.2026 · PDF"
      pagesLabel: string;           // "5 ЛИСТОВ" | "4 ЛИСТА" | "3 ЛИСТА" | "2 ЛИСТА"
      fileUrl: string;              // "/documents/public-offer.pdf"
      previewImage: MediaAsset;     // скан документа для фонового Fill карточки
    }>;
    seo: PageSeo;
  };

  /** Интерактивная карта территории (общая для главной и /territory/) */
  territoryMap: {
    headingLines: [string, string]; // ["КАРТА ТЕРРИТОРИИ", "БАЗЫ ОТДЫХА"]
    description: string;
    ctaLabel: string;               // "ВЫБРАТЬ ДОМИК НА СХЕМЕ"
    entryBadgeLabel: string;        // "Въезд"
    legendItems: Array<{
      id: string;                   // 8 пунктов: cabin-90, cabin-50, cabin-65, cabin-30, pool, banya, parking, staff
      type: 'cabin' | 'infra';
      badgeLabel?: string;          // "90" | "50" | "65" | "30"
      badgeIcon?: IconType;         // "pool_included" | "banya_steam" | "parking_included" | "map_gear"
      title: string;
      subtitle: string;
      popupSummary: string;
      popupPrice?: string;          // опционально (у парковки/персонала может отсутствовать)
      ctaLabel: string;             // "ПОДРОБНЕЕ"
      ctaHref: string;              // "/domiki/domik-90/" или "/territory/#heated-pool"
      mapObjectIds: string[];       // привязка к пинам ниже
    }>;
    pins: MapPinCoordinate[];       // 14 пинов с точными % координатами (таблица ниже)
  };
}

export interface InfraObjectCard {
  id: string;
  title: string;
  description: string;
  image: MediaAsset;
  badgeValue?: string;              // опционально: "до +30°" / "Море"
  badgeLabel?: string;              // опционально: "КРУГЛЫЙ ГОД" / "15 МИН ПЕШКОМ"
  mapObjectIds?: string[];
}

export interface MetricCardData {
  label: string;
  value: string;
  description: string;
}

export interface MapPinCoordinate {
  mapObjectId: string;
  label?: string;
  icon?: IconType;
  coords: {
    desktop: { cxPct: number; cyPct: number };
    tablet: { cxPct: number; cyPct: number };
    mobile: { cxPct: number; cyPct: number };
  };
}

export interface PageSeo {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
}
```

### 5.2. Точные координаты всех 14 маркеров на интерактивной карте (`cx% / cy%` центра маркера)

| Объект (`mapObjectId`) | Отображение в пине | `1440+` (`cx%`, `cy%`) | `768` (`cx%`, `cy%`) | `360` (`cx%`, `cy%`) |
|---|---|---|---|---|
| `object-cabin_50_1` | Текст `50` | `18.35%`, `7.72%` | `20.73%`, `6.97%` | `21.54%`, `6.88%` |
| `object-cabin_90_flagship` | Текст `90` | `29.94%`, `7.72%` | `32.26%`, `6.97%` | `32.77%`, `6.88%` |
| `object-parking_near_cabin_90` | Иконка `parking_included` | `44.55%`, `24.19%` | `47.17%`, `19.08%` | `46.39%`, `18.71%` |
| `object-cabin_50_2` | Текст `50` | `15.17%`, `24.19%` | `17.55%`, `23.44%` | `18.36%`, `23.35%` |
| `object-cabin_65` | Текст `65` | `60.85%`, `26.25%` | `63.09%`, `25.50%` | `63.74%`, `25.41%` |
| `object-cabin_30_1` | Текст `30` | `75.86%`, `35.37%` | `78.22%`, `34.61%` | `79.09%`, `34.53%` |
| `object-cabin_50_3` | Текст `50` | `25.17%`, `36.84%` | `27.55%`, `36.08%` | `28.36%`, `36.00%` |
| `object-staff` | Иконка `map_gear` | `8.86%`, `44.49%` | `11.43%`, `44.34%` | `12.61%`, `44.72%` |
| `object-banya` | Иконка `banya_steam` | `56.59%`, `45.88%` | `59.19%`, `45.52%` | `60.26%`, `45.90%` |
| `object-pool` | Иконка `pool_included` | `45.68%`, `50.59%` | `46.46%`, `47.16%` | `44.44%`, `46.40%` |
| `object-cabin_30_2` | Текст `30` | `67.45%`, `50.96%` | `69.81%`, `50.20%` | `70.68%`, `50.12%` |
| `object-parking_main` | Иконка `parking_included` | `82.50%`, `60.81%` | `85.85%`, `56.01%` | `86.67%`, `56.12%` |
| `object-cabin_30_3` | Текст `30` | `71.77%`, `69.49%` | `74.13%`, `68.73%` | `75.00%`, `68.64%` |
| `marker-entry` | `map-entry_badge` («Въезд») | `77.19%`, `93.27%` | `77.18%`, `93.17%` | `71.33%`, `85.43%` |

### 5.3. Правила условного рендеринга (защита вёрстки для всех домиков и карточек)

1. **Карточка `card-infrastructure_object` (главная и «Что рядом»):**
   - Если `badgeValue` и `badgeLabel` отсутствуют (как у «Бани», «Мангала», «Бора», «Джанхота», «Геленджика», «Троп»), **весь контейнер `card-badge_container` не рендерится**.
   - У корня карточки задано `justify-content: flex-end` (или у `object_description` стоит `margin-top: auto; flex: 1`), поэтому нижний текстовый блок с `bg-blur/progressive-16_0` всегда прижат к низу без пустых зазоров и поломки высоты bento-ячейки.
2. **Динамический шаблон домика (`/domiki/[slug]/`):**
   - **`section-amenities`:** рендерится только если `cabin.amenities?.length > 0`. Сетка адаптивная (`grid-template-columns: repeat(4, 1fr)` на `1440`, `repeat(2, 1fr)` или `auto-fit` на `768`/`360`), поэтому 4, 6 или 8 удобств (например, у студии 30 м² нет 2 спален/посудомойки/2 террас) всегда ложатся аккуратно без пустых ячеек.
   - **`section-room_details` (`base_element` `theme=light`):**
     - Если для конкретного домика нет какой-то комнаты (например, у студии 30 м² объединённая зона вместо отдельных «Спален»), карточка просто не включается в массив `cabin.rooms`. Если `cabin.rooms` пуст — скрывается вся секция.
     - **Если `room.photos.length === 0`** (как в эталоне Figma у `card-kitchen`): вместо `<img>` и контролов слайдера рендерится плейсхолдер внутри `photo_box` с текстом `room.emptyPhotoText` («Фото кухни пока недоступно», `#2F4A3A`, `p/*-big`), стрелки `previous/next` и счётчик `1 / N` скрываются.
     - **Если `room.photos.length === 1`:** отображается фото, а стрелки слайдера и счётчик `1 / 1` скрываются.
     - **Если `room.photos.length > 1`:** отображаются стрелки `previous/next` и бейдж `1 / N`.
   - **`section-related_cabins`:** формируется автоматически как `content.cabins.filter(c => c.id !== currentCabin.id)` (всегда ровно 3 остальных домика в 3 колонки на `1440`, 1–2 на `768`, 1 на `360`).
   - **Кнопка бронирования домика (`bnovoRoomId`):** в шапке Hero и под `section-room_details` вешается `data-bnovo-room-id={cabin.bnovoRoomId}` и `data-booking-action="cabin-direct"`. Когда на следующем этапе будет подключён Bnovo, хендлер откроет `${bookingBaseUrl}?onlyrooms=${cabin.bnovoRoomId}` (а если `bnovoRoomId` пустой — fallback на общий модуль Bnovo или прокрутку/контакт).
3. **`base_element` на `/territory/` (`theme=dark`):**
   - Если `element.metrics` пустой/не задан — контейнер `key_metrics` поверх фото не рендерится.
   - Если `element.photos.length <= 1` — контролы слайдера скрываются.
4. **`map-popup`:**
   - Поле `price` скрывается, если `popupPrice` не задан (актуально для «Парковка» и «Персонал · Въезд 24/7»).
   - Кнопка `ПОДРОБНЕЕ →` скрывается, если `ctaHref` не задан.
5. **Мессенджеры на `/information/` (`section-contacts`):**
   - Иконки `Telegram` и `WhatsApp` рендерятся условно — только если соответствующие URL в `site.messengers` не пустые.
6. **Секция `section-documents`:**
   - Количество точек в мобильной `pagination` строго равно `informationPage.documents.length` (а не захардкожено на 4). Для десктопного веера при изменении количества документов в админке углы и смещения вычисляются формульно от индекса `(i - (N - 1) / 2)`.
