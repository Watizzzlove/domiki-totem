<?php
declare(strict_types=1);

use Totem\Publisher;

if (PHP_SAPI !== 'cli') {
    exit;
}
require __DIR__ . '/vendor/autoload.php';

try {
    $root = dirname(__DIR__) . '/.local';
    $storage = getenv('TOTEM_STORAGE') ?: "$root/storage";
    $cms = new Publisher($root, $storage, 'https://domikitotem.ru');
    $command = $argv[1] ?? '';
    $result = match ($command) {
        'init' => is_file("$storage/current.json") ? $cms->current() : $cms->generate(1),
        'draft' => json_encode($cms->draft(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR),
        'save' => $cms->save(json_decode(file_get_contents($argv[2]), true, 512, JSON_THROW_ON_ERROR)),
        'import' => $cms->media->import($argv[3], $argv[2]),
        'preview', 'publish' => $cms->generate((int) ($argv[2] ?? 0), $command === 'preview'),
        'current' => $cms->current(),
        default => throw new InvalidArgumentException('Use init, draft, save <file>, import <hero|card|gallery|favicon|share> <file>, preview <revision>, publish <revision>, current'),
    };
    echo $result, PHP_EOL;
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . PHP_EOL);
    exit(1);
}
