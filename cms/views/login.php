<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ТОТЕМ · Вход в редактор</title>
  <link rel="stylesheet" href="<?= $panel ?>admin.css">
  <?php if ($expired): ?><meta name="session-expired" content="1"><?php endif ?>
</head>
<body class="login">
  <main>
    <form method="post" action="<?= $panel ?><?= $expired ? '?expired=1' : '' ?>" target="_top">
      <img src="/assets/brand/logo-dark.svg" width="86" alt="ТОТЕМ">
      <h1><?= $setup ? 'Создайте пароль' : 'Вход в редактор' ?></h1>
      <?php if ($expired): ?>
        <p role="status" class="expiry"><?= \Totem\Panel::EXPIRED ?></p>
      <?php else: ?>
        <p><?= $setup ? 'Первый вход на этом компьютере. Сохраните пароль в менеджере паролей.' : 'Управление сайтом базы отдыха «ТОТЕМ»' ?></p>
      <?php endif ?>
      <?php if ($error): ?><p role="alert"><?= htmlspecialchars($error) ?></p><?php endif ?>
      <input type="hidden" name="csrf" value="<?= $csrf ?>">
      <label>Пароль<input required autofocus name="password" type="password" autocomplete="<?= $setup ? 'new' : 'current' ?>-password"
        <?= $setup ? 'minlength="12" placeholder="Минимум 12 символов"' : '' ?>></label>
      <?php if ($setup): ?>
        <label>Повторите пароль<input required name="repeat" type="password" autocomplete="new-password"></label>
      <?php endif ?>
      <button class="primary"><?= $setup ? 'Создать пароль и войти' : 'Войти' ?></button>
    </form>
    <div class="landscape" aria-hidden="true"></div>
  </main>
</body>
</html>
