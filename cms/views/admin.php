<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf" content="<?= $csrf ?>">
  <title>ТОТЕМ · Редактор сайта</title>
  <link rel="stylesheet" href="/admin/admin.css">
  <script type="module" src="/admin/admin.js"></script>
</head>
<body class="admin">
  <header>
    <div class="identity">
      <button id="toggle" aria-controls="drawer" aria-label="Меню" title="Меню" data-icon="panel"></button>
      <img src="/assets/brand/logo-dark.svg" alt="ТОТЕМ" width="46">
      <strong>Редактор сайта</strong>
    </div>
    <div class="segment" id="modes" role="group" aria-label="Режим">
      <button data-icon="pen" data-mode="edit" aria-pressed="true">Правка</button>
      <button data-icon="eye" data-mode="preview" aria-pressed="false">Просмотр</button>
    </div>
    <div class="utilities">
      <a href="/" title="Открыть сайт" target="_blank" rel="noopener" data-icon="external"><span>Открыть сайт</span></a>
      <button id="logout" data-icon="logout" title="Выйти" aria-label="Выйти"></button>
    </div>
  </header>
  <button id="shade" aria-label="Закрыть меню" hidden></button>
  <aside id="drawer" aria-label="Меню редактора">
    <div class="scroll">
      <h2>Страницы</h2>
      <nav id="pages"></nav>
      <hr>
      <h2>Управление</h2>
      <nav id="tools">
        <button data-icon="search" data-action="seo">SEO страницы</button>
        <button data-icon="gear" data-action="site">Настройки базы</button>
        <button data-icon="calendar" data-action="booking">Бронирование Bnovo</button>
        <button data-icon="files" data-action="documents">Документы</button>
        <button data-icon="code" data-action="technical">Технические файлы</button>
        <button data-icon="history" data-action="history">История публикаций</button>
      </nav>
    </div>
    <section class="devices">
      <h2>Размер экрана</h2>
      <div class="segment" id="devices" role="group" aria-label="Размер экрана">
        <button data-width="0" aria-pressed="true" title="По ширине окна">Авто</button>
        <button data-width="1440" data-icon="desktop" aria-pressed="false" title="ПК · 1440 px" aria-label="ПК"></button>
        <button data-width="768" data-icon="tablet" aria-pressed="false" title="Планшет · 768 px" aria-label="Планшет"></button>
        <button data-width="360" data-icon="mobile" aria-pressed="false" title="Телефон · 360 px" aria-label="Телефон"></button>
      </div>
    </section>
  </aside>
  <main id="stage">
    <div id="canvas">
      <iframe id="site" title="Черновик сайта"></iframe>
    </div>
    <div id="bar">
      <button id="changes" data-icon="check" title="Посмотреть изменения"><span>Загрузка…</span></button>
      <button id="publish" class="primary" disabled>Сохранить и опубликовать <b>0</b></button>
    </div>
  </main>
  <dialog id="dialog" aria-labelledby="modalTitle">
    <form id="form">
      <div class="modal-head">
        <h1 id="modalTitle"></h1>
        <button type="button" id="close" aria-label="Закрыть" data-icon="x"></button>
      </div>
      <div id="fields"></div>
      <p id="error" role="alert" hidden></p>
      <div class="modal-foot">
        <button type="button" id="cancel">Отмена</button>
        <button class="primary" id="apply">Применить</button>
      </div>
    </form>
  </dialog>
  <div id="toast" role="status" hidden></div>
</body>
</html>
