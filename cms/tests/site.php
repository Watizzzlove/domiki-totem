<?php
declare(strict_types=1);

// Reuse the isolated release fixtures and assertions from the three visual controls.
require __DIR__ . '/prototype.php';

$state = $cms->state();
$draft = $state['draft'];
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
echo 'PASS ' . count($paths) . " distinct bindings, 21 galleries, 7 routes, edit/preview/static separation\n";

$invalid = $draft;
$invalid['booking']['bnovo']['enabled'] = true;
rejected(fn() => $cms->save($invalid), 'Bnovo');
$invalid = $draft;
array_splice($invalid['informationPage']['documents'], 1, 1);
rejected(fn() => $cms->save($invalid), 'PDF');
$draft['booking']['bnovo']['enabled'] = true;
$draft['booking']['bnovo']['uid'] = 'test-local';
$draft['cabins']['cabin-50']['bnovoRoomId'] = '501';
$draft['site']['phoneDisplay'] = '+7 (999) 555-22-11';
$draft['site']['email'] = 'demo@example.org';
$draft['site']['messengers'] = ['telegramUrl' => '', 'whatsappUrl' => ''];
$draft['cultureAndRules']['rules'][1]['body'] = 'Обновлённые условия проживания';
$draft['territoryPage']['seo']['title'] = 'Сосновый бор';
$draft['territoryPage']['elementsSection']['elements'][0]['photos'] = [];
$draft['territoryMap']['legendItems'][4]['popupSummary'] = 'Описание бассейна';
$draft['technical'] = ['robots' => "User-agent: *\nDisallow: /admin/", 'llms' => '# База ТОТЕМ'];
$docs = &$draft['informationPage']['documents'];
$docs[1]['pdfId'] = $cms->media->importPdf("$build/astro/documents/privacy-policy.pdf");
$docs[] = ['id' => 'new-test', 'title' => 'Новый документ'] + $docs[0];
$next = $cms->generate($cms->save($draft));
$info = page($next, '/information/');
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
check($runtime['booking']['bnovo']['uid'] === 'test-local', 'Booking runtime');
$cabinPage = page($next, '/domiki/domik-50/');
check(textAt($cabinPage, '//*[@data-bnovo-room-id]/@data-bnovo-room-id') === '501', 'Bnovo category');
check(str_contains(textAt($cabinPage, '(//script[@type="application/ld+json"])[2]'), 'Обновлённые условия проживания'), 'FAQ JSON-LD');
check(substr_count(file_get_contents("$next/sitemap.xml"), '<loc>') === 7, 'Sitemap');
foreach ($draft['technical'] as $key => $text) {
    check(file_get_contents("$next/$key.txt") === $text, $key);
}
echo "PASS contacts, documents, territory, SEO, map, Bnovo settings, FAQ and technical files\n";

$old = $state['history'][0]['release'];
$cms->restore($old, $cms->draft()['revision']);
check($cms->current() === $next, 'Restore must leave guests on the latest release');
check($cms->draft()['technical'] === $state['draft']['technical'], 'Snapshot restore');
check(count($cms->state()['history']) === 3, 'History must contain only successful publications');
echo "PASS history and restore to draft\n";
