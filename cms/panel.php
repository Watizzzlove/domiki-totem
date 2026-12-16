<?php
declare(strict_types=1);

use Totem\Login;
use Totem\Panel;
use Totem\Publisher;

// Called by a front controller with private paths and a validated prefix.
if (!isset($panel, $build, $storage, $path) || !str_starts_with($path, $panel)) {
    http_response_code(404);
    exit;
}
ini_set('display_errors', '0');
ini_set('zend.exception_ignore_args', '1');
header('X-Frame-Options: SAMEORIGIN');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'self'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'; "
    . "object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; "
    . "frame-src 'self' https://yandex.ru https://www.yandex.ru");

function reply(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$action = substr($path, strlen($panel));
$method = $_SERVER['REQUEST_METHOD'];
$post = $method === 'POST';
$writes = ['logout', 'upload', 'save', 'restore', 'publish'];
$allowed = $action === '' ? ['GET', 'HEAD', 'POST'] : (in_array($action, $writes, true) ? ['POST'] : ['GET', 'HEAD']);
if (!in_array($method, $allowed, true)) {
    header('Allow: ' . implode(', ', $allowed));
    http_response_code(405);
    exit;
}
if (in_array($action, ['admin.css', 'admin.js', 'edit.css', 'editor.js', 'recovery.js'], true)) {
    Panel::serve(__DIR__ . '/assets', "/$action");
}

try {
    Panel::start($storage, $panel);
    $csrf = $_SESSION['csrf'];
    $login = new Login($storage);
    $setup = !$login->configured();
    if ($setup && PHP_SAPI !== 'cli-server') {
        http_response_code(503);
        exit('Вход ещё не настроен.');
    }
    $authorized = !$setup && isset($_SESSION['last']);
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($action === '' ? ($_POST['csrf'] ?? null) : null);
    $badToken = $post && (!is_string($token) || !hash_equals($csrf, $token));
    $expired = isset($_GET['expired']) || isset($_SESSION['expired']);
    if ($action === '') {
        $error = '';
        if ($badToken) {
            http_response_code(403);
            $expired = true;
        } elseif ($post && (!$authorized || $expired)) {
            $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
            $error = $setup ? $login->setup($password, is_string($_POST['repeat'] ?? null) ? $_POST['repeat'] : '')
                : $login->verify($_SERVER['REMOTE_ADDR'], $password);
            if (!$error) {
                if (!session_regenerate_id(true)) {
                    throw new RuntimeException('Session unavailable');
                }
                $_SESSION = ['last' => time()];
                header("Location: $panel", true, 303);
                exit;
            }
        }
        if ($authorized && !$expired) {
            $_SESSION['last'] = time();
            require __DIR__ . '/views/admin.php';
        } else {
            require __DIR__ . '/views/login.php';
        }
        exit;
    }
    if (!$authorized || $badToken) {
        $status = $authorized ? 403 : 401;
        // Navigations (including the preview iframe and PDF tabs) always get a usable login page.
        if ($action === 'preview' || str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'text/html')
            || in_array($_SERVER['HTTP_SEC_FETCH_DEST'] ?? '', ['iframe', 'document'], true)) {
            http_response_code($status);
            $expired = true;
            $error = '';
            require __DIR__ . '/views/login.php';
            exit;
        }
        reply(['error' => Panel::EXPIRED], $status);
    }
    if ($action === 'logout') {
        Panel::logout();
        reply(['ok' => true]);
    }
    if ($action === 'session') {
        // Probes from idle tabs must never extend the inactivity deadline.
        reply(['remaining' => max(0, $_SESSION['last'] + Panel::ttl() - time())]);
    }
    $_SESSION['last'] = time();
    session_write_close();

    if (preg_match('~^media/([a-f0-9]{64})/([0-9]+\.webp)$~D', $action, $m)) {
        Panel::serve("$storage/media", "/$m[1]/$m[2]");
    }
    if (preg_match('~^thumb/([a-f0-9]{64})$~D', $action, $m)) {
        $files = glob("$storage/media/$m[1]/*.webp");
        natsort($files);
        Panel::serve("$storage/media", "/$m[1]/" . basename(reset($files) ?: ''));
    }
    $cms = new Publisher($build, $storage, 'https://domikitotem.ru');
    if (preg_match('~^brand/(favicon|share)/([a-f0-9]{64})$~D', $action, $m)) {
        Panel::serve("$storage/brand", '/' . basename($cms->media->brandFile($m[1], $m[2])));
    }
    if (preg_match('~^pdf/([a-f0-9]{64})$~D', $action, $m)) {
        $pdf = $cms->media->privatePdf($m[1]);
        $root = str_starts_with($pdf, "$build/astro/documents/") ? "$build/astro/documents" : "$storage/pdf";
        Panel::serve($root, '/' . basename($pdf));
    }
    if ($action === 'preview') {
        header('Content-Type: text/html; charset=utf-8');
        echo $cms->preview($_GET['path'] ?? '/', ($_GET['mode'] ?? '') === 'edit');
        exit;
    }
    if ($action === 'technical') {
        reply($cms->technical($_GET['path'] ?? '/'));
    }
    if ($action === 'state') {
        reply($cms->state());
    }
    if (!$post) {
        http_response_code(404);
        exit;
    }
    if ($action === 'upload') {
        $file = $_FILES['file'] ?? [];
        $role = $_POST['role'] ?? '';
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name']) || !is_string($role)) {
            throw new InvalidArgumentException('Загрузка не удалась. Проверьте размер файла (до 20 МБ).');
        }
        $id = $role === 'pdf' ? $cms->media->importPdf($file['tmp_name']) : $cms->media->import($file['tmp_name'], $role);
        reply(['id' => $id]);
    }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        reply(['error' => 'Ожидается JSON.'], 415);
    }
    $data = json_decode(file_get_contents('php://input'), true, 64, JSON_THROW_ON_ERROR);
    if (!is_array($data) || !is_int($data['revision'] ?? null)
        || ($action === 'restore' && !is_string($data['release'] ?? null))) {
        throw new InvalidArgumentException('Проверьте версию черновика.');
    }
    match ($action) {
        'save' => $cms->save($data),
        'publish' => $cms->generate($data['revision']),
        'restore' => $cms->restore($data['release'], $data['revision']),
    };
    reply($cms->state());
} catch (InvalidArgumentException | JsonException $e) {
    if ($action === 'preview') {
        http_response_code(422);
        exit('Не удалось показать страницу.');
    }
    reply(['error' => $e->getMessage()], 422);
} catch (Throwable $e) {
    if (str_starts_with($e->getMessage(), 'Stale')) {
        reply(['error' => 'Черновик изменён в другой вкладке. Скопируйте свои правки и обновите страницу.'], 409);
    }
    error_log((string) $e);
    if ($action === '' || $action === 'preview') {
        http_response_code(500);
        exit('Редактор временно недоступен. Попробуйте позже.');
    }
    reply(['error' => $action === 'upload' ? 'Проверьте формат и размер файла. Допустимо до 24 Мп и 20 МБ.'
        : 'Не удалось завершить операцию. Проверьте журнал PHP.'], 500);
}
