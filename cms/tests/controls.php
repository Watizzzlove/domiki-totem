<?php
declare(strict_types=1);

use Totem\Content;
use Totem\Login;
use Totem\Panel;
use Totem\Publisher;
use Totem\StaticRelease;

// Use only the temporary store from site.php and synthetic verification results.
$login = new Login($store);
$denied = static fn() => false;
$accepted = static fn() => true;
for ($i = 0; $i < 4; $i++) {
    check($login->attempt('one', $denied, 100 + $i) === -1, 'Retry before limit');
}
check($login->attempt('one', $denied, 104) === 900, 'Fifth failure starts timeout');
check($login->attempt('one', static function () { throw new RuntimeException('Unexpected verification'); }, 105) === 899,
    'Decision under lock');
check($login->attempt('two', $accepted, 105) === 0, 'Independent address');
check($login->attempt('one', $accepted, 1004) === 0, 'Timeout ends');
check($login->attempt('one', $denied, 1005) === -1, 'Reset after success');
echo "PASS sign-in limiter, expiry and independent counters\n";

$panel = Panel::path($store);
check(trim(file_get_contents("$store/.htaccess")) === 'Require all denied', 'Private storage Apache protection');
check($panel !== '/admin/' && $panel === Panel::path($store), 'Stable private route');
$options = Panel::cookieOptions($panel, ['HTTPS' => 'on', 'SERVER_PORT' => 8443]);
check($options['cookie_path'] === $panel && $options['cookie_httponly'] && $options['cookie_secure']
    && $options['cookie_samesite'] === 'Strict' && $options['use_only_cookies'], 'HTTPS cookie configuration');
check(!Panel::cookieOptions($panel, ['SERVER_PORT' => 8788])['cookie_secure'], 'Loopback HTTP cookie configuration');
$clean = $cms->draft();
$legacyRobots = $clean;
$legacyRobots['technical']['robots'] = "Disallow: /admin/\n" . $clean['technical']['robots'];
check(Content::upgrade($legacyRobots) === $clean, 'Removed obsolete robots line');
$invalid = $clean;
$invalid['technical']['robots'] .= $panel;
rejected(fn() => $cms->save($invalid), 'служебный адрес');
check($clean === $cms->draft(), 'Rejected changes must not affect stored content');
rejected(fn() => Publisher::releaseId('invalid'), 'номер публикации');
rejected(fn() => $cms->restore('1-000000000000', $clean['revision']), 'Публикация');
rejected(fn() => $cms->technical('/not-a-page/'), 'Страница');
rejected(fn() => $cms->media->privatePdf('missing'), 'идентификатор');
rejected(fn() => $cms->media->import("$next/llms.txt", 'card'), 'JPEG');
rejected(fn() => $cms->media->importPdf("$next/llms.txt"), 'PDF');
rejected(fn() => $cms->media->importPdf("$photos/nearby-beach.webp"), 'PDF');
echo "PASS private IDs, route list, technical text, image and PDF validation\n";

$publicChecks = 0;
foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($next, FilesystemIterator::SKIP_DOTS)) as $file) {
    if (in_array($file->getExtension(), ['html', 'css', 'js', 'txt', 'xml', 'svg'], true)) {
        StaticRelease::checkText(file_get_contents($file->getPathname()), $panel);
        $publicChecks++;
    }
}
check($publicChecks >= 12, 'Expected guest pages, JS and technical files');
foreach ($state['routes'] as $route) {
    $html = page($next, $route['path']);
    foreach ($html->query('//a[@target="_blank"]') as $link) {
        $rel = explode(' ', $link->getAttribute('rel'));
        check(!array_diff(['noopener', 'noreferrer'], $rel), 'Missing new-tab link controls');
    }
    $template = file_get_contents("$build/templates/" . $route['template'] . '.twig');
    check(!preg_match('/\|\s*raw\b/', $template), 'Unexpected raw Twig output');
}
foreach (['', '/uploads', '/documents', '/assets/brand'] as $subdir) {
    check(is_file("$next$subdir/.htaccess"), 'Missing Apache rules for ' . $subdir);
}
echo "PASS $publicChecks public text files, new-tab links, Twig templates and bundled Apache rules\n";

$before = $cms->state();
check($before['published'] !== $before['draft'], 'Test requires unpublished changes');
$rebuilt = $cms->rebuild();
$after = $cms->state();
check($before['draft'] === $after['draft'] && $before['published'] === $after['published'], 'Rebuild isolation');
check($after['history'][0]['rebuilt'] && array_slice($after['history'], 1) === $before['history'], 'Rebuild history');
check($rebuilt !== $next && file_get_contents("$rebuilt/index.html") === file_get_contents("$next/index.html"),
    'Rebuild must only use the published snapshot');
echo "PASS static rebuild preserves unpublished edits and history\n";
