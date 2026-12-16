<?php
declare(strict_types=1);

namespace Totem;

use RuntimeException;

final class Login
{
    private const WINDOW = 900;
    private const LIMIT = 5;
    private readonly string $file;

    public function __construct(private readonly string $storage)
    {
        $this->file = $storage . '/admin.hash';
    }

    public function configured(): bool
    {
        return is_file($this->file);
    }

    public function setup(string $password, string $repeat): string
    {
        if (PHP_SAPI !== 'cli-server' || mb_strlen($password) < 12 || strlen($password) > 72
            || str_contains($password, "\0") || $password !== $repeat) {
            return 'Пароли должны совпадать. Используйте от 12 символов до 72 байт.';
        }
        $hash = password_hash($password, PASSWORD_DEFAULT, ['cost' => 12]);
        $file = fopen($this->file, 'x');
        if (!$file) {
            return 'Не удалось создать пароль. Обновите страницу.';
        }
        try {
            chmod($this->file, 0600);
            if (fwrite($file, $hash) !== strlen($hash)) {
                throw new RuntimeException('Cannot save password');
            }
        } finally {
            fclose($file);
        }
        return '';
    }

    /** Serialize the decision and verification, including parallel requests and new sessions. */
    public function attempt(string $address, callable $verify, int $now): int
    {
        $key = hash('sha256', $address);
        $lock = fopen($this->storage . '/login.lock', 'c');
        if (!$lock || !flock($lock, LOCK_EX)) {
            throw new RuntimeException('Login unavailable');
        }
        try {
            $file = $this->storage . '/attempts.json';
            $attempts = is_file($file) ? json_decode(file_get_contents($file), true, 16, JSON_THROW_ON_ERROR) : [];
            $attempts = array_filter($attempts, static fn($entry) => $entry['until'] > $now);
            $entry = $attempts[$key] ?? ['count' => 0, 'until' => $now + self::WINDOW];
            if ($entry['count'] >= self::LIMIT) {
                return $entry['until'] - $now;
            }
            $ok = $verify();
            if ($ok) {
                unset($attempts[$key]);
            } else {
                if (++$entry['count'] >= self::LIMIT) {
                    $entry['until'] = $now + self::WINDOW;
                }
                $attempts[$key] = $entry;
            }
            $json = json_encode($attempts, JSON_THROW_ON_ERROR);
            if (file_put_contents("$file.tmp", $json) !== strlen($json) || !rename("$file.tmp", $file)) {
                throw new RuntimeException('Cannot record login outcome');
            }
            return $ok ? 0 : ($entry['count'] >= self::LIMIT ? self::WINDOW : -1);
        } finally {
            fclose($lock);
        }
    }

    public function verify(string $address, string $password): string
    {
        $result = $this->attempt($address, fn() => strlen($password) <= 72 && !str_contains($password, "\0")
            && password_verify($password, file_get_contents($this->file)), time());
        if ($result > 0) {
            http_response_code(429);
            header("Retry-After: $result");
            return 'Слишком много попыток. Попробуйте снова через ' . ceil($result / 60) . ' мин.';
        }
        return $result === 0 ? '' : 'Проверьте пароль и попробуйте снова.';
    }
}
