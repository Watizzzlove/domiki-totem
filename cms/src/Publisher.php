<?php
declare(strict_types=1);

namespace Totem;

use RuntimeException;

final class Publisher
{
    private Renderer $renderer;
    public readonly Media $media;
    private readonly string $draftFile;

    public function __construct(private string $build, private string $storage, string $origin)
    {
        if (!is_dir($storage) && !mkdir($storage, 0700, true)) {
            throw new RuntimeException("Cannot create $storage");
        }
        $this->media = new Media($storage, "$build/astro", Panel::path($storage));
        $this->renderer = new Renderer("$build/templates", $this->media, $origin);
        $this->draftFile = "$storage/draft.json";
        $this->locked(function () {
            // Defence in depth if an Apache alias ever points at the private storage.
            $deny = $this->storage . '/.htaccess';
            if (!file_exists($deny) && !copy(dirname(__DIR__) . '/public/.htaccess', $deny)) {
                throw new RuntimeException('Cannot protect CMS storage');
            }
            if (!file_exists($this->draftFile)) {
                $seed = $this->renderer->content->seed();
                $this->renderer->content->validate($seed);
                $this->writeJson($this->draftFile, $seed);
            }
        });
    }

    private function locked(callable $action): mixed
    {
        $lock = fopen($this->storage . '/publish.lock', 'c');
        if (!$lock || !flock($lock, LOCK_EX)) {
            throw new RuntimeException('Cannot acquire publisher lock');
        }
        try {
            return $action();
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    private function writeJson(string $file, array $data): void
    {
        $json = json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
        $tmp = $file . '.' . bin2hex(random_bytes(6)) . '.tmp';
        if (file_put_contents($tmp, $json) !== strlen($json) || !rename($tmp, $file)) {
            throw new RuntimeException("Cannot commit $file");
        }
    }

    public function draft(): array
    {
        return Content::upgrade(json_decode(file_get_contents($this->draftFile), true, 512, JSON_THROW_ON_ERROR));
    }

    public function save(array $data): int
    {
        return $this->locked(function () use ($data) {
            if ($data['revision'] !== $this->draft()['revision']) {
                throw new RuntimeException('Stale draft revision');
            }
            $this->renderer->content->view($data, '');
            StaticRelease::checkText(json_encode($data, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), Panel::path($this->storage));
            $data['revision']++;
            $this->writeJson($this->draftFile, $data);
            return $data['revision'];
        });
    }

    private function pointer(): array
    {
        $path = $this->storage . '/current.json';
        return is_file($path) ? json_decode(file_get_contents($path), true, 512, JSON_THROW_ON_ERROR) : [];
    }

    public static function releaseId(string $id): string
    {
        if (!preg_match('/^[1-9][0-9]*-[a-f0-9]{12}$/D', $id)) {
            throw new \InvalidArgumentException('Некорректный номер публикации.');
        }
        return $id;
    }

    private function snapshot(string $id): array
    {
        self::releaseId($id);
        $file = $this->storage . "/releases/$id/published.json";
        return Content::upgrade(json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR));
    }

    public function state(): array
    {
        return $this->locked(function () {
            $pointer = $this->pointer();
            return [
                'draft' => $this->draft(),
                'published' => $pointer ? $this->snapshot($pointer['release']) : null,
                'history' => $pointer['history'] ?? [],
                'routes' => $this->renderer->routes(),
                'origin' => $this->renderer->origin,
                'documentCover' => $this->renderer->content->seed()['informationPage']['documents'][0]['previewImage']['assetId'],
                'images' => $this->media->thumbnails(),
            ];
        });
    }

    public function restore(string $release, int $revision): void
    {
        if (!in_array($release, array_column($this->pointer()['history'] ?? [], 'release'), true)) {
            throw new \InvalidArgumentException('Публикация не найдена.');
        }
        $data = $this->snapshot($release);
        $data['revision'] = $revision;
        $this->save($data);
    }

    public function technical(string $path): array
    {
        return $this->renderer->technical($this->draft(), $path);
    }

    public function preview(string $path, bool $editing): string
    {
        return $this->renderer->preview($this->draft(), $path, $editing);
    }

    public function current(): string
    {
        $file = $this->storage . '/current.json';
        if (!is_file($file)) {
            throw new RuntimeException('No published release');
        }
        $id = self::releaseId($this->pointer()['release']);
        return $this->storage . "/releases/$id/public";
    }

    private function copyAssets(string $from, string $to): void
    {
        if (!mkdir($to, 0755, true)) {
            throw new RuntimeException("Cannot create $to");
        }
        foreach (new \FilesystemIterator($from) as $entry) {
            if ($entry->isLink() || !preg_match('/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/D', $entry->getFilename())) {
                throw new RuntimeException('Unexpected asset');
            }
            $dest = $to . '/' . $entry->getFilename();
            if ($entry->isDir()) {
                $this->copyAssets($entry->getPathname(), $dest);
            } elseif (!copy($entry->getPathname(), $dest)) {
                throw new RuntimeException("Cannot copy $dest");
            }
        }
    }

    // The local reader resolves current.json once. No request-time PHP is needed
    // when serving the returned public directory. REG.RU switching is a later step.
    public function generate(int $revision, bool $preview = false): string
    {
        return $this->locked(function () use ($revision, $preview) {
            $data = $this->draft();
            if ($data['revision'] !== $revision) {
                throw new RuntimeException('Stale publish revision');
            }
            return $this->buildRelease($data, $preview);
        });
    }

    // CLI maintenance: rebuild only the active snapshot, even when there are pending edits.
    public function rebuild(): string
    {
        return $this->locked(function () {
            $id = $this->pointer()['release'] ?? throw new RuntimeException('No published release');
            return $this->buildRelease($this->snapshot($id), false, true);
        });
    }

    private function buildRelease(array $data, bool $preview, bool $rebuilt = false): string
    {
        $revision = $data['revision'];
        $id = $revision . '-' . bin2hex(random_bytes(6));
        $folder = $this->storage . ($preview ? '/previews/' : '/releases/') . $id;
        $public = "$folder/public";
        if (!mkdir("$public/documents", 0755, true)) {
            throw new RuntimeException('Cannot prepare release');
        }
        foreach (['_astro', 'assets', 'fonts'] as $dir) {
            $this->copyAssets($this->build . "/astro/$dir", "$public/$dir");
        }
        $this->renderer->render($data, $public, $preview);
        if (!$preview) {
            StaticRelease::prepare($public, Panel::path($this->storage));
            $this->writeJson("$folder/published.json", $data);
            $this->writeJson($this->storage . '/current.json', [
                'release' => $id, 'revision' => $revision,
                'history' => [
                    ['release' => $id, 'revision' => $revision, 'date' => gmdate(DATE_ATOM), 'rebuilt' => $rebuilt],
                    ...($this->pointer()['history'] ?? []),
                ],
            ]);
        }
        return $public;
    }
}
