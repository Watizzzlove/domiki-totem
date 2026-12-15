<?php
declare(strict_types=1);

namespace Totem;

use RuntimeException;
use Twig\Environment;
use Twig\Loader\FilesystemLoader;
use Twig\TwigFilter;

final class Renderer
{
    private Environment $twig;
    private array $routes;
    public readonly Content $content;

    public function __construct(string $templates, Media $media, private string $origin)
    {
        $this->twig = new Environment(new FilesystemLoader($templates), [
            'autoescape' => 'html', 'strict_variables' => true,
        ]);
        $this->twig->addFilter(new TwigFilter('script_json', static fn($value) =>
            json_encode($value, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
                | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT), ['is_safe' => ['html']]));
        $base = json_decode(file_get_contents("$templates/base.json"), true, 512, JSON_THROW_ON_ERROR);
        $this->routes = json_decode(file_get_contents("$templates/manifest.json"), true, 512, JSON_THROW_ON_ERROR)['routes'];
        if (count($this->routes) !== 7 || count(array_unique(array_column($this->routes, 'path'))) !== 7) {
            throw new RuntimeException('Unexpected route manifest');
        }
        $this->content = new Content($base, $media);
    }

    public function routes(): array
    {
        return $this->routes;
    }

    private function page(array $view, array $route, bool $editing, bool $preview = false): string
    {
        $path = $route['path'];
        $type = $route['template'];
        $cabin = $view['cards'][$route['id'] ?? ''] ?? null;
        $seo = match ($type) {
            'home' => $view['homeSeo'],
            'cabin' => $cabin['seo'],
            'territory', 'information' => $view[$type . 'Page']['seo'],
        };
        $page = [
            'seo' => $seo,
            'canonical' => $this->origin . $path,
            'ogImage' => $this->origin . ($cabin['heroImage']['src'] ?? $view['hero']['backgroundImage']['src']),
        ];
        $runtime = ['booking' => $view['booking']];
        if ($type === 'home' || $type === 'territory') {
            $runtime['territoryMap'] = $view['map'];
        }
        if ($preview) {
            $runtime['booking']['bnovo']['openInNewTab'] = true;
        }
        if ($editing) {
            $view['site']['yandex']['mapEmbedUrl'] = $view['site']['yandex']['reviewsEmbedUrl'] = 'about:blank';
        }
        $related = array_diff_key($view['cards'], [$route['id'] ?? '' => true]);
        $html = $this->twig->render($type . '.twig', $view + compact('editing', 'page', 'runtime', 'cabin', 'related'));
        if (substr_count($html, '<h1 ') !== 1 || (!$editing && str_contains($html, ' data-edit-path="'))) {
            throw new RuntimeException("Invalid output for $path");
        }
        return $html;
    }

    public function preview(array $data, string $path, bool $editing): string
    {
        foreach ($this->routes as $route) {
            if ($route['path'] === $path) {
                return $this->page($this->content->view($data, ''), $route, $editing, true);
            }
        }
        throw new \InvalidArgumentException('Страница не найдена.');
    }

    private function write(string $file, string $text): void
    {
        if (file_put_contents($file, $text) !== strlen($text)) {
            throw new RuntimeException("Could not write $file");
        }
    }

    public function render(array $data, string $public, bool $editing): void
    {
        $view = $this->content->view($data, $public);
        $urls = '';
        foreach ($this->routes as $route) {
            $dir = $public . $route['path'];
            if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
                throw new RuntimeException("Cannot create $dir");
            }
            $this->write($dir . 'index.html', $this->page($view, $route, $editing));
            $urls .= '<url><loc>' . htmlspecialchars($this->origin . $route['path'], ENT_XML1) . "</loc></url>\n";
        }
        $this->write("$public/robots.txt", $data['technical']['robots']);
        $this->write("$public/llms.txt", $data['technical']['llms']);
        $this->write("$public/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
            . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n$urls</urlset>\n");
    }
}
