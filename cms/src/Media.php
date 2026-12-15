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

    public function pdfUrl(string $id): string
    {
        return $this->pdfs[$id] ?? "/documents/$id.pdf";
    }

    public function pdf(string $id, string $public): string
    {
        $url = $this->pdfUrl($id);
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


    private const BRAND_FILES = [
        'favicon' => [192, 192, 'png'],
        'share' => [1200, 630, 'jpg'],
    ];

    /** Keep transparency and fit the icon. Fill social cards with a centred crop. */
    private function encodeBrandImage(\GdImage $source, string $role, string $hash): void
    {
        [$width, $height] = self::BRAND_FILES[$role];
        $dir = $this->storage . '/brand';
        if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
            throw new RuntimeException('Cannot create brand image directory');
        }
        $dest = $this->brandFile($role, $hash);
        if (is_file($dest)) {
            return;
        }
        $tmp = $dest . '.' . bin2hex(random_bytes(6));
        $out = imagecreatetruecolor($width, $height);
        $icon = $role === 'favicon';
        if ($icon) {
            imagealphablending($out, false);
            imagesavealpha($out, true);
            imagefill($out, 0, 0, imagecolorallocatealpha($out, 0, 0, 0, 127));
        } else {
            imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255));
        }
        $x = imagesx($source);
        $y = imagesy($source);
        $scale = $icon ? min($width / $x, $height / $y) : max($width / $x, $height / $y);
        $sw = max(1, min($x, (int) round($width / $scale)));
        $sh = max(1, min($y, (int) round($height / $scale)));
        $w = max(1, min($width, (int) round($sw * $scale)));
        $h = max(1, min($height, (int) round($sh * $scale)));
        imagecopyresampled($out, $source, intdiv($width - $w, 2), intdiv($height - $h, 2),
            intdiv($x - $sw, 2), intdiv($y - $sh, 2), $w, $h, $sw, $sh);
        $encoded = $icon ? imagepng($out, $tmp, 8) : imagejpeg($out, $tmp, 88);
        if (!$encoded || !getimagesize($tmp) || !rename($tmp, $dest)) {
            throw new RuntimeException('Cannot encode site image');
        }
    }

    public function brandFile(string $role, string $hash): string
    {
        $ext = self::BRAND_FILES[$role][2];
        return $this->storage . "/brand/$role-$hash.$ext";
    }

    public function brandUrl(string $role, string $hash, string $public): string
    {
        $source = $this->brandFile($role, $hash);
        if (!is_file($source)) {
            throw new \InvalidArgumentException('Загрузите изображение заново.');
        }
        if ($public === '') {
            return "/admin/brand/$role/$hash";
        }
        $url = '/assets/brand/' . basename($source);
        if (!is_file($public . $url) && !copy($source, $public . $url)) {
            throw new RuntimeException('Cannot publish site image');
        }
        return $url;
    }

    /** Create immutable, content-addressed derivatives outside the public directory. */
    public function import(string $file, string $role): string
    {
        $widths = self::WIDTHS[$role] ?? [];
        if (!$widths && !isset(self::BRAND_FILES[$role])) {
            throw new RuntimeException('Unknown image role');
        }
        if (!is_file($file) || filesize($file) > 20 * 1024 * 1024) {
            throw new RuntimeException('Image missing or larger than 20 MiB');
        }
        $info = @getimagesize($file);
        if (!$info || $info[0] * $info[1] > 24000000 || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
            throw new RuntimeException('Expected a JPEG, PNG or WebP up to 24 MP');
        }
        $format = isset(self::BRAND_FILES[$role]) ? 'brand-v1' : 'webp-v1';
        $hash = hash('sha256', "$format|$role|" . hash_file('sha256', $file));
        $target = $this->storage . '/media/' . $hash;
        if ($widths && is_dir($target)) {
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
        if (isset(self::BRAND_FILES[$role])) {
            $this->encodeBrandImage($source, $role, $hash);
            return $hash;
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
