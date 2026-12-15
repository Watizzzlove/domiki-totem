<?php
declare(strict_types=1);

namespace Totem;

use RuntimeException;

final class Media
{
    private const WIDTHS = [
        'hero' => [800, 1440, 2560],
        'card' => [640, 1280, 1920],
        'gallery' => [480, 960, 1280],
    ];

    /** @var array<string, list<string>> */
    private array $originals = [];


    private array $pdfs = [];

    public function __construct(private string $storage, private string $assets) {}

    public function registerPdf(string $url): string
    {
        $id = hash('sha256', $url);
        $this->pdfs[$id] = $url;
        return $id;
    }

    public function importPdf(string $file): string
    {
        if (!is_file($file) || filesize($file) > 20 * 1024 * 1024 || mime_content_type($file) !== 'application/pdf'
            || file_get_contents($file, false, null, 0, 5) !== '%PDF-') {
            throw new \InvalidArgumentException('Выберите PDF размером до 20 МБ.');
        }
        $id = hash_file('sha256', $file);
        $dir = $this->storage . '/pdf';
        if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
            throw new RuntimeException('Cannot create PDF directory');
        }
        $dest = "$dir/$id.pdf";
        if (!is_file($dest)) {
            $tmp = $dest . '.' . bin2hex(random_bytes(6));
            if (!copy($file, $tmp) || !rename($tmp, $dest)) {
                throw new RuntimeException('Cannot save PDF');
            }
        }
        return $id;
    }

    public function pdf(string $id, string $public): string
    {
        $url = $this->pdfs[$id] ?? "/documents/$id.pdf";
        $source = isset($this->pdfs[$id]) ? $this->assets . $url : $this->storage . "/pdf/$id.pdf";
        if (!is_file($source)) {
            throw new RuntimeException('Не найден PDF документа.');
        }
        if ($public === '') {
            return '/admin/pdf/' . $id;
        }
        if (!is_file($public . $url) && !copy($source, $public . $url)) {
            throw new RuntimeException('Cannot publish PDF');
        }
        return $url;
    }

    public function privatePdf(string $id): string
    {
        return isset($this->pdfs[$id]) ? $this->assets . $this->pdfs[$id] : $this->storage . "/pdf/$id.pdf";
    }

    public function thumbnails(): array
    {
        return array_map(static fn($paths) => $paths[0], $this->originals);
    }


    public function register(array $image, array $smaller = []): array
    {
        $paths = [...$smaller, $image['src']];
        $key = hash('sha256', implode('|', $paths));
        $this->originals[$key] = $paths;
        return ['assetId' => $key, 'alt' => $image['alt']];
    }

    /** Create immutable, content-addressed derivatives outside the public directory. */
    public function import(string $file, string $role): string
    {
        $widths = self::WIDTHS[$role] ?? throw new RuntimeException('Unknown image role');
        if (!is_file($file) || filesize($file) > 20 * 1024 * 1024) {
            throw new RuntimeException('Image missing or larger than 20 MiB');
        }
        $info = @getimagesize($file);
        if (!$info || $info[0] * $info[1] > 24000000 || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
            throw new RuntimeException('Expected a JPEG, PNG or WebP up to 24 MP');
        }
        $hash = hash('sha256', 'webp-v1|' . $role . '|' . hash_file('sha256', $file));
        $target = $this->storage . '/media/' . $hash;
        if (is_dir($target)) {
            return $hash;
        }
        $source = @imagecreatefromstring(file_get_contents($file));
        if (!$source) {
            throw new RuntimeException('Unreadable image');
        }
        if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
            $orientation = (@exif_read_data($file))['Orientation'] ?? 1;
            if (in_array($orientation, [2, 4, 5, 7], true)) {
                imageflip($source, IMG_FLIP_HORIZONTAL);
            }
            $angle = match ($orientation) {
                3, 4 => 180, 5, 8 => 90, 6, 7 => -90, default => 0
            };
            if ($angle) {
                $source = imagerotate($source, $angle, 0);
            }
        }
        $tmp = $target . '-' . bin2hex(random_bytes(6));
        if (!mkdir($tmp, 0700, true)) {
            throw new RuntimeException('Cannot create media directory');
        }
        foreach ($widths as $width) {
            $w = min($width, imagesx($source));
            $h = max(1, (int) round(imagesy($source) * $w / imagesx($source)));
            $result = imagecreatetruecolor($w, $h);
            imagealphablending($result, false);
            imagesavealpha($result, true);
            imagecopyresampled($result, $source, 0, 0, 0, 0, $w, $h, imagesx($source), imagesy($source));
            $output = "$tmp/$w.webp";
            if (!imagewebp($result, $output, 83) || !is_file($output) || !getimagesize($output)) {
                throw new RuntimeException('Could not encode WebP');
            }
            unset($result);
            if ($w === imagesx($source)) {
                break;
            }
        }
        if (!rename($tmp, $target)) {
            throw new RuntimeException('Cannot commit media');
        }
        return $hash;
    }

    public function resolve(array $reference, string $public): array
    {
        $id = $reference['assetId'];
        $variants = [];
        if (isset($this->originals[$id])) {
            $paths = $this->originals[$id];
        } else {
            $paths = [];
            $dest = "$public/uploads/$id";
            foreach (glob($this->storage . "/media/$id/*.webp") as $file) {
                $name = basename($file);
                if ($public === '') {
                    $paths[] = "/admin/media/$id/$name";
                    continue;
                }
                $paths[] = "/uploads/$id/$name";
                if (!is_dir($dest) && !mkdir($dest, 0755, true)) {
                    throw new RuntimeException('Cannot create uploads directory');
                }
                if (!is_file("$dest/$name") && !copy($file, "$dest/$name")) {
                    throw new RuntimeException('Could not publish variant');
                }
            }
        }
        foreach ($paths as $path) {
            if ($public === '') {
                $file = str_starts_with($path, '/admin/') ? $this->storage . substr($path, 6) : $this->assets . $path;
            } else {
                $file = $public . $path;
            }
            $info = @getimagesize($file);
            if (!$info || $info[2] !== IMAGETYPE_WEBP) {
                throw new RuntimeException('Missing or invalid WebP: ' . $path);
            }
            $variants[$info[0]] = ['src' => $path, 'width' => $info[0], 'height' => $info[1]];
        }
        if (!$variants) {
            throw new RuntimeException('Unknown asset ' . $id);
        }
        ksort($variants, SORT_NUMERIC);
        $srcset = array_map(fn($v) => $v['src'] . ' ' . $v['width'] . 'w', $variants);
        return end($variants) + ['alt' => $reference['alt'], 'srcset' => implode(', ', $srcset)];
    }
}
