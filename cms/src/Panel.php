<?php
declare(strict_types=1);

namespace Totem;

use RuntimeException;

final class Panel
{
    public const EXPIRED = 'Сессия истекла. Войдите снова';

    // Provision only from the CLI. Never reveal the route through a public redirect.
    public static function path(string $storage): string
    {
        $path = getenv('TOTEM_PANEL_PATH');
        if ($path === false) {
            $file = "$storage/panel.path";
            if (PHP_SAPI === 'cli' && !is_file($file)) {
                $handle = fopen($file, 'x');
                if ($handle) {
                    $value = '/totem-' . bin2hex(random_bytes(10)) . '/';
                    chmod($file, 0600);
                    if (fwrite($handle, $value) !== strlen($value)) {
                        throw new RuntimeException('Cannot write panel.path');
                    }
                    fclose($handle);
                }
            }
            $path = is_file($file) ? trim(file_get_contents($file)) : '';
        }
        if (!preg_match('~^/[a-z][a-z0-9_-]{7,63}/$~D', $path)
            || in_array($path, ['/territory/', '/information/', '/documents/'], true)) {
            throw new RuntimeException('Invalid panel.path. Run php cms/cli.php panel or set TOTEM_PANEL_PATH.');
        }
        return $path;
    }

    public static function ttl(): int
    {
        $ttl = (int) (getenv('TOTEM_SESSION_TTL') ?: 14400);
        return $ttl > 0 && $ttl <= 86400 ? $ttl : 14400;
    }

    public static function cookieOptions(string $panel, array $server): array
    {
        $https = (!empty($server['HTTPS']) && strtolower($server['HTTPS']) !== 'off')
            || (int) $server['SERVER_PORT'] === 443;
        return [
            'cookie_path' => $panel, 'cookie_httponly' => true, 'cookie_secure' => $https,
            'cookie_samesite' => 'Strict', 'cookie_lifetime' => 0,
            'use_strict_mode' => true, 'use_only_cookies' => true, 'use_trans_sid' => false,
        ];
    }

    public static function serve(string $root, string $relative): never
    {
        $dir = realpath($root);
        $file = realpath($root . $relative);
        $type = match (pathinfo($relative, PATHINFO_EXTENSION)) {
            'png' => 'image/png', 'jpg' => 'image/jpeg', 'webp' => 'image/webp', 'svg' => 'image/svg+xml',
            'pdf' => 'application/pdf', 'woff2' => 'font/woff2', 'js' => 'text/javascript', 'css' => 'text/css',
            'html' => 'text/html; charset=utf-8', 'txt' => 'text/plain; charset=utf-8', 'xml' => 'application/xml',
            default => null,
        };
        if (!$type || !$dir || !$file || !str_starts_with($file, $dir . DIRECTORY_SEPARATOR) || !is_file($file)) {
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

    public static function start(string $storage, string $panel): void
    {
        $dir = "$storage/sessions";
        if (!is_dir($dir) && !mkdir($dir, 0700) && !is_dir($dir)) {
            throw new RuntimeException('Cannot create private session directory');
        }
        session_name('totem' . substr(hash('sha256', $storage . $panel . $_SERVER['SERVER_PORT']), 0, 16));
        if (!session_start(self::cookieOptions($panel, $_SERVER) + [
            'save_path' => $dir,
            'gc_maxlifetime' => self::ttl(), 'cache_limiter' => '',
        ])) {
            throw new RuntimeException('Cannot start session');
        }
        if (isset($_SESSION['last']) && $_SESSION['last'] <= time() - self::ttl()) {
            $_SESSION = ['expired' => true];
        }
        $_SESSION['csrf'] ??= bin2hex(random_bytes(24));
    }

    public static function logout(): void
    {
        $params = session_get_cookie_params();
        unset($params['lifetime']);
        setcookie(session_name(), '', ['expires' => 1] + $params);
        $_SESSION = [];
        session_destroy();
    }
}
