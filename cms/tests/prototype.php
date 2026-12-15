<?php
declare(strict_types=1);

use Totem\Publisher;
use Totem\Renderer;

require dirname(__DIR__) . '/vendor/autoload.php';

function check(bool $ok, string $message): void
{
    if (!$ok) {
        throw new RuntimeException($message);
    }
}

function rejected(callable $fn, string $reason): void
{
    try {
        $fn();
    } catch (RuntimeException | InvalidArgumentException $e) {
        check(str_contains($e->getMessage(), $reason), 'Unexpected error: ' . $e->getMessage());
        return;
    }
    throw new RuntimeException("Expected rejection: $reason");
}

function page(string $root, string $route = '/'): DOMXPath
{
    $html = file_get_contents($root . $route . 'index.html');
    $document = new DOMDocument();
    $document->loadHTML($html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    return new DOMXPath($document);
}

function textAt(DOMXPath $x, string $selector): string
{
    return trim($x->evaluate("string($selector)"));
}

function gallery(string $root, array $captions): void
{
    $x = page($root, '/domiki/domik-50/');
    $box = '//*[@id="room-kitchen"]';
    $images = $x->query($box . '//*[@data-photo-slide]/img');
    $count = count($captions);
    check($images->length === $count, 'Gallery size');
    foreach ($images as $i => $img) {
        check($img->getAttribute('alt') === $captions[$i], "Wrong frame $i");
        check(is_file($root . $img->getAttribute('src')), 'Missing slide file');
    }
    foreach (['slider', 'prev', 'next', 'counter'] as $name) {
        check($x->query($box . '//*[@data-photo-' . $name . ']')->length === (int) ($count > 1), "Incorrect $name");
    }
    check($x->query($box . '//*[@class="base-el__empty"]')->length === (int) !$count, 'Placeholder');
    if ($count > 1) {
        check(textAt($x, $box . '//*[@data-photo-counter]') === "1 / $count", 'Counter');
    }
}

$build = dirname(__DIR__, 2) . '/.local';
$store = "$build/tests/" . bin2hex(random_bytes(6));
$origin = 'https://domikitotem.ru';
$cms = new Publisher($build, $store, $origin);
$draft = $cms->draft();
$initial = $cms->generate(1);
$renderer = new Renderer("$build/templates", $cms->media, $origin);
$original = $draft['cabins']['cabin-50']['rooms']['kitchen']['photos'];
gallery($initial, array_column($original, 'alt'));
check(str_contains(file_get_contents("$initial/index.html"), 'ОТ 6 000 ₽ / НОЧЬ'), 'Initial price');
$draft['cabins']['cabin-50']['rooms']['kitchen']['photos'] = [];
check($cms->save($draft) === 2, 'Draft revision');
rejected(fn() => $cms->save($draft), 'Stale draft');
rejected(fn() => $cms->generate(1), 'Stale publish');
$preview = $cms->generate(2, true);
gallery($preview, []);
check($cms->current() === $initial, 'Preview must not change public output');
check(str_contains(file_get_contents("$preview/domiki/domik-50/index.html"), 'data-edit-path="cabins.cabin-50.rooms.kitchen.photos"'), 'Missing empty gallery edit path');
$draft = $cms->draft();
$draft['cabins']['cabin-50']['rooms']['kitchen']['photos'] = [$original[2]];
$renderer->render($draft, $preview, true);
gallery($preview, [$original[2]['alt']]);
$invalid = $draft;
$invalid['cabins']['cabin-50']['rooms']['kitchen']['photos'][] = $original[2];
rejected(fn() => $cms->save($invalid), 'Duplicate frame');
$invalid = $draft;
$invalid['cabins']['cabin-50']['priceFromRub'] = -1;
rejected(fn() => $cms->save($invalid), 'priceFromRub');
$invalid = $draft;
$invalid['cabins']['cabin-50']['cardImage']['assetId'] = str_repeat('0', 64);
rejected(fn() => $cms->save($invalid), 'Unknown asset');
check($cms->draft()['revision'] === 2, 'Invalid media changed the draft');
// Simulate missing media between saving and publishing, only in the isolated test store.
$cms->save($draft);
file_put_contents($store . '/draft.json', json_encode(['revision' => 3] + $invalid, JSON_THROW_ON_ERROR));
rejected(fn() => $cms->generate(3), 'Unknown asset');
check($cms->current() === $initial, 'Failed release changed the active site');

$photos = "$build/astro/assets/photos";
$draft['revision'] = 3;
$cabin = &$draft['cabins']['cabin-50'];
$cabin['cardTitle'] = 'Домик «Сосна» & веранда';
$cabin['priceFromRub'] = 4200;
$cabin['cardImage'] = ['assetId' => $cms->media->import("$photos/nearby-beach.webp", 'card'), 'alt' => 'Пляж "Тотем"'];
$new = ['id' => 'added', 'assetId' => $cms->media->import("$photos/nearby-trails.webp", 'gallery'), 'alt' => 'Тропа & сосны'];
$original[0]['alt'] = 'Обновлённый кадр';
$cabin['rooms']['kitchen']['photos'] = [$original[2], $new, $original[0]];
$draft['homePage']['hero']['backgroundImage'] = [
    'assetId' => $cms->media->import("$photos/section-culture_and_rules-desktop.webp", 'hero'),
    'alt' => 'Ветки сосны на фоне леса',
];
$draft['homePage']['hero']['titleLines'][1] = 'ЛЕС И МОРЕ';
$cms->save($draft);
$draft = $cms->draft();
$renderer->render($draft, $preview, true);
$published = $cms->generate(4);
check($cms->current() === $published, 'Release pointer');
check(is_file(dirname($published) . '/published.json'), 'Missing private snapshot');
gallery($published, [$original[2]['alt'], $new['alt'], $original[0]['alt']]);
gallery($initial, array_column($renderer->content->seed()['cabins']['cabin-50']['rooms']['kitchen']['photos'], 'alt'));
echo "PASS gallery: 0/1/N, add, remove, reorder, alt, controls\n";

$pages = json_decode(file_get_contents("$build/templates/manifest.json"), true)['routes'];
foreach ($pages as $route) {
    $path = $route['path'];
    $html = file_get_contents($published . $path . 'index.html');
    check(!preg_match('~(?:data-(?:edit|cms)-|__TT_|/admin/|<\?php|/domiki-totem/|\[minPrice\]|\[price\])~', $html), "Public output: $path");
    $x = page($published, $path);
    check($x->query('//h1')->length === 1, "H1 $path");
    check(textAt($x, '//link[@rel="canonical"]/@href') === $origin . $path, "Canonical $path");
    $runtime = json_decode(textAt($x, '//*[@id="totem-runtime-data"]'), true, 512, JSON_THROW_ON_ERROR);
    check(!isset($runtime['cabins']) && isset($runtime['booking']), "Runtime $path");
    foreach ($x->query('//img/@src | //link[@rel="stylesheet"]/@href | //script/@src') as $asset) {
        check(is_file($published . $asset->value), "Missing resource on $path: " . $asset->value);
    }
    if (in_array($path, ['/', '/territory/'], true)) {
        $legend = array_column($runtime['territoryMap']['legendItems'], null, 'id')['cabin-50'];
        check($legend['popupPrice'] === 'ОТ 4 200 ₽ / НОЧЬ' && str_contains($legend['subtitle'], '4 200 ₽'), "Map $path");
    }
    if ($path === '/domiki/domik-50/') {
        check(str_contains(textAt($x, '//meta[@name="description"]/@content'), '4 200 ₽'), 'SEO price');
        check(str_contains(textAt($x, '//*[@class="hero-cabin__price"]'), '4 200 ₽'), 'Cabin price');
        check(!str_contains(textAt($x, '//*[@class="hero-cabin__img"]/@src'), '/uploads/'), 'Independent hero');
    } elseif ($path === '/' || $route['template'] === 'cabin') {
        $a = '//a[@href="/domiki/domik-50/"]';
        check(textAt($x, $a . '//*[@class="cabin-card__title"]') === $cabin['cardTitle'], 'Card title');
        check(str_contains(textAt($x, $a . '/@aria-label'), '4 200 ₽'), 'Accessible price');
        check(str_contains(textAt($x, $a . '//*[@class="cabin-card__price"]'), '4 200 ₽'), 'Card price');
        check(textAt($x, $a . '/img/@alt') === $cabin['cardImage']['alt'], 'Card image alt');
        check(str_starts_with(textAt($x, $a . '/img/@src'), '/uploads/'), 'Card image');
    }
}
echo "PASS card: title, price, URL, image, alt, aria, related, SEO and map\n";
$home = page($published);
$img = '//img[@class="hero-home__img"]';
$preload = '//link[@rel="preload" and @as="image"]';
$src = textAt($home, $img . '/@src');
$set = textAt($home, $img . '/@srcset');
check(str_contains(textAt($home, '//h1'), 'ЛЕС И МОРЕ'), 'H1 change');
check(str_contains(textAt($home, '//*[@class="hero-home__subtitle"]'), '4 200 ₽'), 'Minimum price');
check(textAt($home, $img . '/@alt') === $draft['homePage']['hero']['backgroundImage']['alt'], 'Hero alt');
check(str_starts_with($src, '/uploads/') && textAt($home, $preload . '/@href') === $src, 'Hero preload');
check($set === textAt($home, $preload . '/@imagesrcset'), 'Preload alignment');
check(textAt($home, '//meta[@property="og:image"]/@content') === $origin . $src, 'Hero OG');
check(textAt($home, $img . '/@height') === '1420', 'Updated hero dimensions');
$widths = [];
foreach (explode(', ', $set) as $entry) {
    [$url, $width] = explode(' ', $entry);
    $info = getimagesize($published . $url);
    check($info[0] . 'w' === $width && $info[2] === IMAGETYPE_WEBP, 'Hero width/format');
    $widths[] = $info[0];
}
check($widths === [800, 1440, 2560], 'Responsive image candidates');
echo "PASS hero: title, alt, dimensions, WebP 800/1440/2560, preload, OG\n";
echo "PASS 7 pages, preview isolation, validation, version conflict and failed publish\n";
file_put_contents("$build/tests/last.json", json_encode(compact('initial', 'preview', 'published'), JSON_THROW_ON_ERROR));
