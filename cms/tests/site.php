<?php
declare(strict_types=1);

// Reuse the isolated release fixtures and assertions from the three visual controls.
require __DIR__ . '/prototype.php';

$state = $cms->state();
$draft = $state['draft'];
$legacy = $draft;
$legacy['schemaVersion'] = 2;
unset($legacy['booking']['bnovo']['bookingBaseUrl']);
$legacy['site']['yandex'] += ['rating' => '5,0', 'reviewsCountLabel' => '156 отзывов'];
unset($legacy['site']['faviconId']);
foreach (['homePage', 'territoryPage', 'informationPage'] as $name) {
    unset($legacy[$name]['seo']['shareImageId']);
}
foreach (array_keys($legacy['cabins']) as $id) {
    unset($legacy['cabins'][$id]['seo']['shareImageId']);
}
$upgraded = Totem\Content::upgrade($legacy);
$renderer->content->validate($upgraded);
// JSON object keys may be appended in a different order than in a fresh seed.
check($upgraded == $draft, 'v2 migration must preserve content and revision');
$v3 = $draft;
$v3['schemaVersion'] = 3;
unset($v3['booking']['bnovo']['bookingBaseUrl']);
check(Totem\Content::upgrade($v3) == $draft, 'v3 must gain the booking origin field');
check(Totem\Content::upgrade($draft) === $draft, 'Upgrading v4 must be a no-op');
$paths = [];
$galleries = [];
foreach ($state['routes'] as $route) {
    $path = $route['path'];
    $html = $cms->preview($path, true);
    check(!str_contains($html, '<script type="module"'), "Edit scripts on $path");
    $dom = new DOMDocument();
    $dom->loadHTML($html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    $x = new DOMXPath($dom);
    check(!$x->query('//iframe[starts-with(@src,"https:")]')->length, 'External iframe in Edit');
    foreach ($x->query('//*[@data-edit-path]') as $node) {
        $key = $node->getAttribute('data-edit-path');
        $value = $draft;
        foreach (explode('.', $key) as $part) {
            check(is_array($value) && array_key_exists($part, $value), "Unknown editor path $key on $path");
            $value = $value[$part];
        }
        $paths[$key] = true;
        if ($node->getAttribute('data-edit-type') === 'gallery') {
            $galleries[$key] = true;
        }
    }
    $previewHtml = $cms->preview($path, false);
    check(str_contains($previewHtml, '<script type="module"') && !str_contains($previewHtml, 'data-edit-'), 'Preview mode');
    $static = file_get_contents($cms->current() . $path . 'index.html');
    check(!preg_match('~data-(edit|cms)-|__TT_|/admin/~', $static), 'Private markers in guest HTML');
}
check(count($galleries) === 21 && count($paths) >= 330, 'Binding coverage');
check(str_contains($cms->preview('/', false), 'yandex.ru/sprav/widget/rating-badge/188167061135'), 'Live rating in preview');
check(!str_contains($cms->preview('/', true), 'rating-badge/188167061135'), 'No live rating in Edit');
echo 'PASS ' . count($paths) . " distinct bindings, 21 galleries, 7 routes, edit/preview/static separation\n";

$invalid = $draft;
$invalid['booking']['bnovo']['enabled'] = true;
rejected(fn() => $cms->save($invalid), 'Bnovo');
$invalid = $draft;
array_splice($invalid['informationPage']['documents'], 1, 1);
rejected(fn() => $cms->save($invalid), 'PDF');
$draft['booking']['bnovo']['enabled'] = true;
$draft['booking']['bnovo']['uid'] = '12345678-1234-4321-8123-123456789abc';
$draft['booking']['bnovo']['bookingBaseUrl'] = 'https://reservationsteps.ru';
foreach (array_keys($draft['cabins']) as $i => $id) {
    $draft['cabins'][$id]['bnovoRoomId'] = (string) (501 + $i);
}
foreach (['', 'http://reservationsteps.ru', 'https://reservationsteps.ru@invalid.example',
    'https://reservationsteps.ru.invalid.example', 'https://reservationsteps.ru:444',
    'https://reservationsteps.ru/?next=other', 'https://reservationsteps.ru/#fragment', '//reservationsteps.ru'] as $url) {
    $invalid = $draft;
    $invalid['booking']['bnovo']['bookingBaseUrl'] = $url;
    rejected(fn() => $cms->save($invalid), 'Bnovo');
}
foreach (['', 'test-local', $draft['booking']['bnovo']['uid'] . "\n", '00000000-0000-0000-0000-000000000000'] as $uid) {
    $invalid = $draft;
    $invalid['booking']['bnovo']['uid'] = $uid;
    rejected(fn() => $cms->save($invalid), 'Bnovo');
}
foreach (['', '0', '01', '-1', '12345678901', '1&lang=en', "22\n", 11, $draft['cabins']['cabin-90']['bnovoRoomId']] as $room) {
    $invalid = $draft;
    $invalid['cabins']['cabin-50']['bnovoRoomId'] = $room;
    rejected(fn() => $cms->save($invalid), 'Bnovo');
}
$disabled = $draft;
$disabled['booking']['bnovo']['enabled'] = false;
$view = $renderer->content->view($disabled, '');
check($view['booking']['bnovo']['uid'] === '' && $view['cards']['cabin-50']['bnovoRoomId'] === '', 'Private disabled settings');
check($cms->draft() === $state['draft'], 'Rejected saves must leave the draft intact');
echo "PASS Bnovo origin, UID, distinct category IDs and disabled settings\n";
$draft['site']['phoneDisplay'] = '+7 (999) 555-22-11';
$draft['site']['email'] = 'demo@example.org';
$draft['site']['messengers'] = ['telegramUrl' => '', 'whatsappUrl' => ''];
$draft['cultureAndRules']['rules'][1]['body'] = 'Обновлённые условия проживания';
$draft['territoryPage']['seo']['title'] = 'Сосновый бор';
$draft['territoryPage']['elementsSection']['elements'][0]['photos'] = [];
$draft['territoryMap']['legendItems'][4]['popupSummary'] = 'Описание бассейна';
$draft['technical'] = ['robots' => "User-agent: *\nAllow: /", 'llms' => '# База ТОТЕМ'];
$docs = &$draft['informationPage']['documents'];
$docs[1]['pdfId'] = $cms->media->importPdf("$build/astro/documents/privacy-policy.pdf");
$docs[] = ['id' => 'new-test', 'title' => 'Новый документ'] + $docs[0];
$draft['site']['faviconId'] = $cms->media->import("$photos/nearby-beach.webp", 'favicon');
$draft['informationPage']['seo']['shareImageId'] = $cms->media->import("$photos/nearby-beach.webp", 'share');
$draft['site']['yandex']['reviewsEmbedUrl'] = 'https://yandex.ru/maps-reviews-widget/123456789?comments';
$next = $cms->generate($cms->save($draft));
$info = page($next, '/information/');
$favicon = textAt($info, '//link[@rel="icon"]/@href');
$share = textAt($info, '//meta[@property="og:image"]/@content');
check(str_starts_with($favicon, '/assets/brand/') && str_starts_with($share, "$origin/assets/brand/"), 'Published brand URLs');
check(array_slice(getimagesize($next . $favicon), 0, 3) === [192, 192, IMAGETYPE_PNG], 'PNG favicon');
check(array_slice(getimagesize($next . substr($share, strlen($origin))), 0, 3) === [1200, 630, IMAGETYPE_JPEG], 'Social card crop');
check(textAt($info, '//meta[@name="twitter:image"]/@content') === $share, 'Twitter image');
foreach ($state['routes'] as $route) {
    $x = page($next, $route['path']);
    check(textAt($x, '//link[@rel="icon"]/@href') === $favicon, 'Site-wide favicon');
    check((textAt($x, '//meta[@property="og:image"]/@content') === $share) === ($route['path'] === '/information/'), 'Per-page social image');
}
check(str_contains(file_get_contents("$next/index.html"), 'rating-badge/123456789?theme=dark'), 'Rating must follow reviews ID');
check(!is_file($published . $favicon), 'Brand assets must stay out of earlier releases');
echo "PASS v2 migration, site icon, page-specific sharing image and Yandex rating\n";
check($info->query('//*[@data-doc-card]')->length === 5 && $info->query('//*[@data-carousel-dot]')->length === 5, 'PDF pagination');
check(!$info->query('//*[@class="messenger-link"]')->length, 'Empty messengers');
check(textAt($info, '//*[@class="contacts-card__phone"]/@href') === 'tel:+79995552211', 'Derived phone');
$policy = textAt($info, '//*[@class="site-footer__legal-link"]/@href');
check($policy === '/documents/' . $docs[1]['pdfId'] . '.pdf' && is_file($next . $policy), 'Privacy policy update');
check(!file_exists("$next/documents/privacy-policy.pdf"), 'Unlinked document in public');
$territory = page($next, '/territory/');
check(textAt($territory, '//title') === 'Сосновый бор', 'Territory SEO');
check($territory->query('//*[@id="element-heated-pool"]//*[@class="base-el__empty"]')->length === 1, 'Empty territory gallery');
$runtime = json_decode(textAt($territory, '//*[@id="totem-runtime-data"]'), true, 512, JSON_THROW_ON_ERROR);
check($runtime['territoryMap']['legendItems'][4]['popupSummary'] === 'Описание бассейна', 'Map runtime');
check($runtime['booking']['bnovo'] === $draft['booking']['bnovo'], 'Booking runtime');
$cabinPage = page($next, '/domiki/domik-50/');
check(textAt($cabinPage, '//*[@data-bnovo-room-id]/@data-bnovo-room-id') === $draft['cabins']['cabin-50']['bnovoRoomId'], 'Bnovo category');
check(str_contains(textAt($cabinPage, '(//script[@type="application/ld+json"])[2]'), 'Обновлённые условия проживания'), 'FAQ JSON-LD');
check(substr_count(file_get_contents("$next/sitemap.xml"), '<loc>') === 7, 'Sitemap');
$tech = $cms->technical('/information/');
check($tech['schema'][0]['@type'] === 'LodgingBusiness' && count($tech['schema']) === 1, 'Information JSON-LD');
check($cms->technical('/territory/')['schema'][1]['@type'] === 'FAQPage', 'Territory JSON-LD');
check($tech['sitemap'] === file_get_contents("$next/sitemap.xml"), 'Sitemap preview');
check($tech['full'] === file_get_contents("$next/llms-full.txt"), 'LLM preview');
check(str_contains($tech['full'], 'Новый документ') && !str_contains($tech['full'], '/admin/'), 'Public LLM document links');
foreach ($draft['technical'] as $key => $text) {
    check(file_get_contents("$next/$key.txt") === $text, $key);
}
echo "PASS contacts, documents, territory, SEO, map, Bnovo settings, FAQ and technical files\n";

$old = $state['history'][0]['release'];
// Simulate restoring from an untouched v2 snapshot in this isolated store.
$snapshot = "$store/releases/$old/published.json";
file_put_contents($snapshot, json_encode($legacy, JSON_THROW_ON_ERROR));
$cms->restore($old, $cms->draft()['revision']);
check($cms->draft()['schemaVersion'] === 4 && $cms->draft()['site']['faviconId'] === '', 'Restored draft migration');
check(json_decode(file_get_contents($snapshot), true)['schemaVersion'] === 2, 'Original snapshot was modified');
check($cms->current() === $next, 'Restore must leave guests on the latest release');
check($cms->draft()['technical'] === $state['draft']['technical'], 'Snapshot restore');
check(count($cms->state()['history']) === 3, 'History must contain only successful publications');
echo "PASS history and restore to draft\n";

require __DIR__ . '/controls.php';
