<?php
declare(strict_types=1);

use Totem\Panel;
use Totem\Publisher;

// Development host only. Apache serves the generated release directly.
if (PHP_SAPI !== 'cli-server' || $_SERVER['REMOTE_ADDR'] !== '127.0.0.1'
    || $_SERVER['HTTP_HOST'] !== '127.0.0.1:' . $_SERVER['SERVER_PORT']) {
    http_response_code(403);
    exit;
}
ini_set('display_errors', '0');
require __DIR__ . '/vendor/autoload.php';
$build = dirname(__DIR__) . '/.local';
$storage = getenv('TOTEM_STORAGE') ?: "$build/storage";
$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
$panel = Panel::path($storage);
if ($path === rtrim($panel, '/')) {
    header("Location: $panel", true, 303);
    exit;
}
if (str_starts_with($path, $panel)) {
    require __DIR__ . '/panel.php';
    exit;
}

if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)
    || !preg_match('~^/(?:[a-zA-Z0-9_-]+/)*(?:[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.[a-z0-9]+)?$~D', $path)
    || str_contains($path, '..')) {
    http_response_code(404);
    exit;
}
$pointer = "$storage/current.json";
if (is_file($pointer)) {
    $id = Publisher::releaseId(json_decode(file_get_contents($pointer), true, 16, JSON_THROW_ON_ERROR)['release']);
    $root = "$storage/releases/$id/public";
    $relative = $path . (str_ends_with($path, '/') ? 'index.html' : '');
    if (is_file($root . $relative)) {
        Panel::serve($root, $relative);
    }
}
if (preg_match('~^/(?:assets|fonts|_astro)/~', $path)) {
    Panel::serve("$build/astro", $path);
}
http_response_code(404);
