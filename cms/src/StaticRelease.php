<?php
declare(strict_types=1);

namespace Totem;

use RuntimeException;

final class StaticRelease
{
    public static function checkText(string $text, string $panel): void
    {
        $text = rawurldecode(str_replace('\/', '/', $text));
        if (stripos($text, trim($panel, '/')) !== false || stripos($text, '/admin/') !== false) {
            throw new \InvalidArgumentException('Удалите служебный адрес редактора из публичных материалов.');
        }
    }

    public static function prepare(string $public, string $panel): void
    {
        $files = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($public, \FilesystemIterator::SKIP_DOTS));
        foreach ($files as $file) {
            $extension = $file->getExtension();
            if ($file->isLink() || !$file->isFile()
                || !in_array($extension, ['html', 'css', 'js', 'svg', 'txt', 'xml', 'woff2', 'pdf', 'png', 'webp', 'jpg'], true)) {
                throw new RuntimeException('Unexpected file in static release');
            }
            if (in_array($extension, ['html', 'css', 'js', 'svg', 'txt', 'xml'], true)) {
                $text = file_get_contents($file->getPathname());
                self::checkText($text, $panel);
                if (preg_match('~data-(edit|cms)-|__TT_|X-CSRF-Token|<\?php|(?:preview|technical)\?path=|(?:admin|editor|recovery)\.js\b~i', $text)) {
                    throw new RuntimeException('Private marker in public release');
                }
            }
        }
        $source = dirname(__DIR__) . '/apache';
        foreach (['' => '.htaccess', '/uploads' => 'media.htaccess', '/documents' => 'media.htaccess',
                     '/assets/brand' => 'media.htaccess'] as $directory => $rules) {
            $target = $public . $directory;
            if ((!is_dir($target) && !mkdir($target, 0755, true)) || !copy("$source/$rules", "$target/.htaccess")) {
                throw new RuntimeException('Could not install Apache rules');
            }
        }
    }
}
