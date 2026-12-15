<?php
declare(strict_types=1);

use Totem\Publisher;

// Development host only. The deployment document root is a static release.
if (PHP_SAPI !== 'cli-server' || $_SERVER['REMOTE_ADDR'] !== '127.0.0.1'
    || $_SERVER['HTTP_HOST'] !== '127.0.0.1:' . $_SERVER['SERVER_PORT']) {
    http_response_code(403);
    exit;
}
ini_set('display_errors', '0');
$build = dirname(__DIR__) . '/.local';
$storage = getenv('TOTEM_STORAGE') ?: "$build/storage";
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

function reply(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function serve(string $file): never
{
    $type = match (pathinfo($file, PATHINFO_EXTENSION)) {
        'png' => 'image/png', 'jpg' => 'image/jpeg', 'webp' => 'image/webp', 'svg' => 'image/svg+xml', 'pdf' => 'application/pdf', 'woff2' => 'font/woff2',
        'js' => 'text/javascript', 'css' => 'text/css', 'html' => 'text/html; charset=utf-8',
        'txt' => 'text/plain; charset=utf-8', 'xml' => 'application/xml', default => null,
    };
    if (!$type || !is_file($file)) {
        http_response_code(404);
        exit;
    }
    header("Content-Type: $type");
    header('Content-Length: ' . filesize($file));
    if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') {
        readfile($file);
    }
    exit;
}

if ($path === '/admin') {
    header('Location: /admin/');
    exit;
}
if (!str_starts_with($path, '/admin/')) {
    if (!preg_match('~^/(?:[a-zA-Z0-9_-]+/)*(?:[a-zA-Z0-9_.-]+\.[a-z0-9]+)?$~D', $path) || str_contains($path, '..')) {
        http_response_code(404);
        exit;
    }
    $pointer = "$storage/current.json";
    $id = is_file($pointer) ? json_decode(file_get_contents($pointer), true)['release'] : null;
    $file = "$storage/releases/$id/public$path" . (str_ends_with($path, '/') ? 'index.html' : '');
    if (!is_file($file) && preg_match('~^/(?:assets|fonts|_astro)/~', $path)) {
        serve("$build/astro$path");
    }
    serve($file);
}

header("Content-Security-Policy: frame-ancestors 'self'; base-uri 'none'; object-src 'none'");
if (in_array($path, ['/admin/admin.css', '/admin/admin.js', '/admin/edit.css', '/admin/editor.js'], true)) {
    serve(__DIR__ . '/public' . $path);
}
if (!is_file("$build/templates/manifest.json") || !is_file(__DIR__ . '/vendor/autoload.php')) {
    reply(['error' => 'Сначала установите зависимости Composer и выполните npm run build:cms.'], 503);
}
require __DIR__ . '/vendor/autoload.php';
if (!is_dir($storage) && !mkdir($storage, 0700, true)) {
    reply(['error' => 'Хранилище недоступно.'], 500);
}
session_name('totem' . $_SERVER['SERVER_PORT']);
session_start([
    'cookie_path' => '/admin/', 'cookie_httponly' => true, 'cookie_samesite' => 'Strict',
    'use_strict_mode' => true, 'gc_maxlifetime' => 14400,
]);
$csrf = $_SESSION['csrf'] ??= bin2hex(random_bytes(24));
$login = "$storage/admin.hash";
$setup = !is_file($login);
$authorized = !$setup && ($_SESSION['last'] ?? 0) > time() - 14400;
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($post && !hash_equals($csrf, $_SERVER['HTTP_X_CSRF_TOKEN'] ?? $_POST['csrf'] ?? '')) {
    reply(['error' => 'Обновите страницу для продолжения.'], 403);
}
if ($path === '/admin/') {
    $error = '';
    if ($post && !$authorized) {
        $password = $_POST['password'] ?? '';
        if ($setup) {
            if (mb_strlen($password) < 12 || strlen($password) > 72 || $password !== ($_POST['repeat'] ?? null)) {
                $error = 'Пароли должны совпадать. Используйте от 12 символов до 72 байт.';
            } else {
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $file = fopen($login, 'x');
                if (!$file || fwrite($file, $hash) !== strlen($hash)) {
                    $error = 'Не удалось создать пароль. Обновите страницу.';
                } else {
                    fclose($file);
                    chmod($login, 0600);
                }
            }
        } elseif (!password_verify($password, file_get_contents($login))) {
            usleep(500000);
            $error = 'Проверьте пароль и попробуйте снова.';
        }
        if (!$error) {
            session_regenerate_id(true);
            $_SESSION = ['last' => time()];
            header('Location: /admin/', true, 303);
            exit;
        }
    }
    require __DIR__ . ($authorized ? '/views/admin.php' : '/views/login.php');
    exit;
}
if (!$authorized) {
    reply(['error' => 'Войдите в редактор заново.'], 401);
}
if ($path === '/admin/logout' && $post) {
    session_destroy();
    reply(['ok' => true]);
}
$_SESSION['last'] = time();
session_write_close();

try {
    if (preg_match('~^/admin/media/([a-f0-9]{64})/([0-9]+\.webp)$~D', $path, $m)) {
        serve("$storage/media/$m[1]/$m[2]");
    }
    if (preg_match('~^/admin/thumb/([a-f0-9]{64})$~D', $path, $m)) {
        $files = glob("$storage/media/$m[1]/*.webp");
        natsort($files);
        serve(reset($files) ?: '');
    }
    $cms = new Publisher($build, $storage, 'https://domikitotem.ru');
    if (preg_match('~^/admin/brand/(favicon|share)/([a-f0-9]{64})$~D', $path, $m)) {
        serve($cms->media->brandFile($m[1], $m[2]));
    }
    if (preg_match('~^/admin/pdf/([a-f0-9]{64})$~D', $path, $m)) {
        serve($cms->media->privatePdf($m[1]));
    }
    if ($path === '/admin/preview') {
        header('Content-Type: text/html; charset=utf-8');
        echo $cms->preview($_GET['path'] ?? '/', ($_GET['mode'] ?? '') === 'edit');
        exit;
    }
    if ($path === '/admin/technical' && !$post) {
        reply($cms->technical($_GET['path'] ?? '/'));
    }
    if ($path === '/admin/state' && !$post) {
        reply($cms->state());
    }
    if (!$post) {
        reply(['error' => 'Требуется POST.'], 405);
    }
    if ($path === '/admin/upload') {
        $file = $_FILES['file'] ?? [];
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
            throw new InvalidArgumentException('Загрузка не удалась. Проверьте размер файла (до 20 МБ).');
        }
        $role = $_POST['role'] ?? '';
        $id = $role === 'pdf' ? $cms->media->importPdf($file['tmp_name']) : $cms->media->import($file['tmp_name'], $role);
        reply(['id' => $id]);
    }
    $data = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
    switch ($path) {
        case '/admin/save':
            $cms->save($data);
            break;
        case '/admin/publish':
            $cms->generate($data['revision']);
            break;
        case '/admin/restore':
            $cms->restore($data['release'], $data['revision']);
            break;
        default:
            reply(['error' => 'Действие не найдено.'], 404);
    }
    reply($cms->state());
} catch (InvalidArgumentException | JsonException $e) {
    reply(['error' => $e->getMessage()], 422);
} catch (Throwable $e) {
    if (str_starts_with($e->getMessage(), 'Stale')) {
        reply(['error' => 'Черновик изменён в другой вкладке. Скопируйте свои правки и обновите страницу.'], 409);
    }
    error_log((string) $e);
    reply(['error' => $path === '/admin/upload' ? 'Проверьте формат и размер файла. Допустимо до 24 Мп и 20 МБ.'
        : 'Не удалось завершить операцию. Проверьте журнал PHP.'], 500);
}
