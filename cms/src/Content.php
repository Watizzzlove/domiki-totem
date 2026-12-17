<?php
declare(strict_types=1);

namespace Totem;

use InvalidArgumentException;
use Opis\JsonSchema\Errors\ErrorFormatter;
use Opis\JsonSchema\Validator;

final class Content
{
    private readonly object $schema;
    private readonly array $seed;

    public function __construct(private readonly array $base, private readonly Media $media)
    {
        $this->schema = json_decode(file_get_contents(__DIR__ . '/../content.schema.json'), false, 512, JSON_THROW_ON_ERROR);
        $data = self::upgrade(self::withBrandFields($base));
        $data['revision'] = 1;
        $data['site'] += ['checkIn' => '14:00', 'checkOut' => '12:00', 'petsAllowed' => true];
        $data['technical'] = [
            'robots' => "User-agent: *\nAllow: /\nSitemap: https://domikitotem.ru/sitemap.xml\n",
            'llms' => "# База отдыха «ТОТЕМ»\n\n> Дивноморское, Краснодарский край\n\n"
                . "- [Домики](https://domikitotem.ru/)\n- [Территория](https://domikitotem.ru/territory/)\n"
                . "- [Контакты и документы](https://domikitotem.ru/information/)\n",
        ];
        $data['cabins'] = array_column($data['cabins'], null, 'id');
        foreach ($data['cabins'] as $id => &$cabin) {
            $cabin['rooms'] = array_column($cabin['rooms'], null, 'id');
            foreach ($cabin['rooms'] as &$room) {
                $this->registerGallery($room, $id);
            }
            unset($room);
        }
        unset($cabin);
        foreach ($data['territoryPage']['elementsSection']['elements'] as &$el) {
            $this->registerGallery($el, 'territory');
        }
        unset($el);
        foreach ($data['informationPage']['documents'] as &$doc) {
            $doc['pdfId'] = $media->registerPdf($doc['fileUrl']);
        }
        unset($doc);
        foreach ($data['territoryMap']['legendItems'] as &$item) {
            $item += ['popupPrice' => '', 'badgeLabel' => ''];
        }
        unset($item);
        foreach (['homePage' => 'infrastructureSection', 'territoryPage' => 'nearbySection'] as $page => $section) {
            foreach ($data[$page][$section]['cards'] as &$item) {
                $item += ['badgeLabel' => '', 'badgeValue' => ''];
            }
            unset($item);
        }
        $this->seed = $this->project($data, $this->schema);
    }

    private function registerGallery(array &$group, string $parent): void
    {
        $group['emptyPhotoText'] ??= 'Фото пока недоступно';
        foreach ($group['photos'] as $i => &$photo) {
            $photo['id'] = hash('sha256', implode('/', [$parent, $group['id'], $photo['src'], $i]));
        }
    }

    // The closed JSON schema also defines the editable subset of the Astro seed.
    private function project(mixed $value, object $schema, string $path = ''): mixed
    {
        if (isset($schema->{'$ref'})) {
            $name = basename($schema->{'$ref'});
            if ($name === 'image' || $name === 'frame') {
                $sizes = $path === '.homePage.hero.backgroundImage'
                    ? ['/assets/photos/hero-main-800.webp', '/assets/photos/hero-main-1440.webp'] : [];
                return $this->media->register($value, $sizes) + ($name === 'frame' ? ['id' => $value['id']] : []);
            }
            $schema = $this->schema->{'$defs'}->$name;
        }
        if (!is_array($value)) {
            return $value;
        }
        $result = [];
        foreach ($schema->properties ?? $value as $key => $unused) {
            $child = $schema->properties->$key ?? $schema->items ?? $schema->additionalProperties;
            $result[$key] = $this->project($value[$key], $child, "$path.$key");
        }
        return $result;
    }

    // Read old snapshots without rewriting their history or advancing the draft.
    public static function upgrade(array $data): array
    {
        if (isset($data['technical']['robots'])) {
            $data['technical']['robots'] = preg_replace('~^Disallow:[ \t]*/admin/[ \t]*(?:\r?\n|$)~mi', '', $data['technical']['robots']);
        }
        if (($data['schemaVersion'] ?? null) === 2) {
            $data = self::withBrandFields($data);
        }
        if (($data['schemaVersion'] ?? null) === 3) {
            $data['booking']['bnovo']['bookingBaseUrl'] ??= '';
            $data['schemaVersion'] = 4;
        }
        return $data;
    }

    private static function withBrandFields(array $data): array
    {
        unset($data['site']['yandex']['rating'], $data['site']['yandex']['reviewsCountLabel']);
        $data['site']['faviconId'] = '';
        foreach (['homePage', 'territoryPage', 'informationPage'] as $page) {
            $data[$page]['seo']['shareImageId'] = '';
        }
        foreach ($data['cabins'] as $id => $cabin) {
            $data['cabins'][$id]['seo']['shareImageId'] = '';
        }
        $data['schemaVersion'] = 3;
        return $data;
    }

    public function seed(): array
    {
        return $this->seed;
    }

    private static function uniqueIds(array $items): void
    {
        $ids = array_column($items, 'id');
        if (count($ids) !== count(array_unique($ids))) {
            throw new InvalidArgumentException('Duplicate frame or document ID');
        }
    }

    public function validate(array $data): void
    {
        array_walk_recursive($data, static function ($value): void {
            if (is_string($value) && preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)) {
                throw new InvalidArgumentException('Удалите непечатаемые символы из текста.');
            }
        });
        $object = json_decode(json_encode($data, JSON_THROW_ON_ERROR), false, 512, JSON_THROW_ON_ERROR);
        $check = (new Validator())->validate($object, $this->schema);
        if (!$check->isValid()) {
            $errors = (new ErrorFormatter())->format($check->error());
            foreach (array_keys($errors) as $path) {
                if ($path === '/booking/bnovo/bookingBaseUrl') {
                    throw new InvalidArgumentException('Bnovo принимает только разрешённый адрес HTTPS без пути и параметров.');
                }
                if ($path === '/booking/bnovo/uid') {
                    throw new InvalidArgumentException('Укажите UID модуля Bnovo в формате UUID.');
                }
                if (str_ends_with($path, '/bnovoRoomId')) {
                    throw new InvalidArgumentException('ID категории Bnovo должен содержать от 1 до 10 цифр, без нуля в начале.');
                }
            }
            throw new InvalidArgumentException(json_encode($errors, JSON_UNESCAPED_UNICODE));
        }
        foreach ($data['technical'] as $value) {
            if (strlen($value) > 65536) {
                throw new InvalidArgumentException('Размер технического файла превышает 64 КБ.');
            }
        }
        $this->sameKeys($this->seed['cabins'], $data['cabins']);
        foreach ($data['cabins'] as $id => $cabin) {
            $base = $this->seed['cabins'][$id];
            $this->sameKeys($base['rooms'], $cabin['rooms']);
            $this->sameKeys($base['amenities'], $cabin['amenities']);
            foreach ($cabin['rooms'] as $key => $room) {
                $this->sameKeys($base['rooms'][$key]['features'], $room['features']);
                self::uniqueIds($room['photos']);
            }
        }
        foreach ($data['territoryPage']['elementsSection']['elements'] as $el) {
            self::uniqueIds($el['photos']);
        }
        $docs = $data['informationPage']['documents'];
        self::uniqueIds($docs);
        if (!in_array('privacy-policy', array_column($docs, 'id'), true)) {
            throw new InvalidArgumentException('Нужен PDF политики обработки персональных данных.');
        }
        $bnovo = $data['booking']['bnovo'];
        $n = $data['booking']['limits'];
        $ids = array_filter(array_column($data['cabins'], 'bnovoRoomId'), 'strlen');
        if (count($ids) !== count(array_unique($ids))) {
            throw new InvalidArgumentException('Каждому домику нужен свой ID категории Bnovo.');
        }
        if ($bnovo['enabled'] && (!$bnovo['bookingBaseUrl'] || !$bnovo['uid'] || count($ids) !== count($data['cabins']))) {
            throw new InvalidArgumentException('Укажите адрес Bnovo, UID и все ID категорий или отключите бронирование.');
        }
        if ($n['minAdults'] > $n['defaultAdults'] || $n['defaultAdults'] > $n['maxAdults']
            || $n['maxAdults'] > $n['maxTotalGuests'] || $n['maxChildren'] + $n['minAdults'] > $n['maxTotalGuests']) {
            throw new InvalidArgumentException('Проверьте ограничения числа гостей.');
        }
        foreach ($this->base['territoryMap']['legendItems'] as $i => $item) {
            if ($item['type'] === 'cabin' && trim($data['territoryMap']['legendItems'][$i]['badgeLabel']) === '') {
                throw new InvalidArgumentException('Укажите подпись метки домика на карте.');
            }
        }
        if (!filter_var($data['site']['email'], FILTER_VALIDATE_EMAIL)
            || !preg_match('/^\d{10,15}$/D', preg_replace('/\D/', '', $data['site']['phoneDisplay']))) {
            throw new InvalidArgumentException('Проверьте телефон и электронную почту.');
        }
    }

    private function sameKeys(array $expected, array $actual): void
    {
        if (array_diff_key($expected, $actual) || array_diff_key($actual, $expected)) {
            throw new InvalidArgumentException('Cabin and room IDs must match the layout');
        }
    }

    private static function money(int $rub): string
    {
        return number_format($rub, 0, ',', ' ') . ' ₽';
    }

    private static function icon(array $item): array
    {
        $name = str_replace('_', '-', $item['icon']);
        return $item + ['src' => '/assets/icons/' . $name . '-dark.svg'];
    }

    private function resolveImages(array $source, string $public): array
    {
        if (isset($source['assetId'])) {
            return $this->media->resolve($source, $public);
        }
        // Build a detached view even if a CLI caller kept references to draft rows.
        $data = [];
        foreach ($source as $key => $value) {
            $data[$key] = is_array($value) ? $this->resolveImages($value, $public) : $value;
        }
        if (!empty($data['shareImageId'])) {
            $data['shareUrl'] = $this->media->brandUrl('share', $data['shareImageId'], $public);
        }
        if (isset($data['photos'])) {
            $data['count'] = count($data['photos']);
            $data['empty'] = !$data['count'];
            $data['hasSlider'] = $data['count'] > 1;
        }
        if (isset($data['badgeValue'])) {
            $data['hasBadge'] = trim($data['badgeValue']) !== '' && trim($data['badgeLabel']) !== '';
        }
        return $data;
    }

    private function documents(array &$data, string $public): void
    {
        $docs = &$data['informationPage']['documents'];
        $count = count($docs);
        $data['hasDocumentPages'] = $count > 1;
        foreach ($docs as $i => &$doc) {
            $doc['publicUrl'] = $this->media->pdfUrl($doc['pdfId']);
            $doc['fileUrl'] = $this->media->pdf($doc['pdfId'], $public);
            if ($doc['id'] === 'privacy-policy') {
                $data['site']['legal']['privacyPolicyUrl'] = $doc['fileUrl'];
            }
            $norm = $i - ($count - 1) / 2;
            $doc['style'] = sprintf('--fan-rot-d: %sdeg; --fan-rot-t: %sdeg; --fan-y-d: %dpx; --fan-y-t: %dpx; --fan-norm: %s;',
                $norm * 4, round($norm * 3.33, 2), abs($norm) > 1 ? 14 : 0, abs($norm) > 1 ? 12 : 0, $norm);
            $doc['slideLabel'] = 'Слайд ' . ($i + 1) . ': ' . $doc['title'];
            $doc['current'] = $i ? 'false' : 'true';
            $doc['dotClass'] = 'totem-pagination__dot' . ($i ? '' : ' is-active');
        }
    }

    public function view(array $data, string $public): array
    {
        $this->validate($data);
        $data = $this->resolveImages($data, $public);
        $this->documents($data, $public);
        $site = &$data['site'];
        $site['iconUrl'] = $site['faviconId']
            ? $this->media->brandUrl('favicon', $site['faviconId'], $public)
            : '/assets/brand/logo-dark.svg';
        if (!preg_match('~^https://(?:www\.)?yandex\.ru/maps-reviews-widget/([0-9]+)/?(?:\?|$)~', $site['yandex']['reviewsEmbedUrl'], $m)) {
            throw new InvalidArgumentException('Укажите адрес виджета отзывов Яндекса с числовым ID организации.');
        }
        $site['yandex']['badgeUrl'] = "https://yandex.ru/sprav/widget/rating-badge/$m[1]?theme=dark";
        $site['phoneHref'] = 'tel:+' . preg_replace('/\D/', '', $site['phoneDisplay']);
        $site['hasMessengers'] = (bool) array_filter($site['messengers']);
        $site['yandex'] += $this->base['site']['yandex'];
        // Keep disabled identifiers in the private draft and snapshots only.
        if (!$data['booking']['bnovo']['enabled']) {
            $data['booking']['bnovo']['uid'] = $data['booking']['bnovo']['bookingBaseUrl'] = '';
            foreach (array_keys($data['cabins']) as $id) {
                $data['cabins'][$id]['bnovoRoomId'] = '';
            }
        }
        $n = $data['booking']['limits']['defaultAdults'];
        $data['defaultGuests'] = $n . ($n % 10 === 1 && $n !== 11 ? ' взрослый' : ' взрослых');
        $age = $data['booking']['limits']['maxChildAge'];
        $data['adultAgeHint'] = 'От ' . ($age + 1) . ($age === 0 ? ' года' : ' лет');
        $data['childAgeHint'] = $age ? 'До ' . $age . ($age === 1 ? ' года' : ' лет') : 'До года';
        $minimum = min(array_column($data['cabins'], 'priceFromRub'));
        $hero = $data['homePage']['hero'];
        $hero['descriptionLines'] = str_replace('[minPrice]', self::money($minimum), $hero['descriptionLines']);
        $homeSeo = str_replace('[minPrice]', self::money($minimum), $data['homePage']['seo']);
        $cards = [];
        foreach ($this->base['cabins'] as $original) {
            $id = $original['id'];
            $cabin = $data['cabins'][$id] + $original;
            $amount = self::money($cabin['priceFromRub']);
            $cabin['priceLabel'] = 'ОТ ' . $amount . ' / НОЧЬ';
            $cabin['href'] = '/domiki/' . $cabin['slug'] . '/';
            $cabin['specs'] = implode('  /  ', $cabin['specsParts']);
            $cabin['seo'] = str_replace('[price]', $amount, $cabin['seo']);
            $cabin['amenities'] = array_map(self::icon(...), array_replace_recursive($original['amenities'], $cabin['amenities']));
            $cabin['amenityCount'] = count($cabin['amenities']);
            $rooms = [];
            foreach ($original['rooms'] as $room) {
                $row = $cabin['rooms'][$room['id']];
                $row['features'] = array_map(self::icon(...), array_replace_recursive($room['features'], $row['features']));
                $rooms[] = $row + ['id' => $room['id']];
            }
            $cabin['rooms'] = $rooms;
            $cards[$id] = $cabin;
        }
        $map = array_intersect_key($this->base['territoryMap'], array_flip(['legendItems', 'pins']));
        foreach ($map['legendItems'] as $i => &$item) {
            $item = $data['territoryMap']['legendItems'][$i] + $item;
            $card = $cards[$item['id']] ?? null;
            if ($card) {
                $item['subtitle'] = str_replace('[price]', self::money($card['priceFromRub']), $item['subtitle']);
                $item['popupPrice'] = $card['priceLabel'];
                $item['ctaHref'] = $card['href'];
            }
        }
        unset($item);
        $legends = array_column($map['legendItems'], null, 'id');
        $data['territoryMap']['legendItems'] = $map['legendItems'];
        $lodging = [
            '@context' => 'https://schema.org', '@type' => 'LodgingBusiness',
            'name' => 'База отдыха «' . $site['brand'] . '»', 'description' => $homeSeo['description'],
            'telephone' => $site['phoneDisplay'], 'email' => $site['email'],
            'priceRange' => "от $minimum RUB", 'numberOfRooms' => array_sum(array_column($cards, 'countOnSite')),
            'address' => [
                '@type' => 'PostalAddress', 'streetAddress' => $site['addressShort'],
                'addressLocality' => 'с. Дивноморское, Геленджик', 'addressRegion' => 'Краснодарский край', 'addressCountry' => 'RU',
            ],
            'geo' => ['@type' => 'GeoCoordinates', 'latitude' => $site['yandex']['lat'], 'longitude' => $site['yandex']['lng']],
            'checkinTime' => $site['checkIn'], 'checkoutTime' => $site['checkOut'], 'petsAllowed' => $site['petsAllowed'],
        ];
        $faq = [
            '@context' => 'https://schema.org', '@type' => 'FAQPage',
            'mainEntity' => array_map(fn($r) => [
                '@type' => 'Question', 'name' => $r['title'],
                'acceptedAnswer' => ['@type' => 'Answer', 'text' => $r['body']],
            ], $data['cultureAndRules']['rules']),
        ];
        return $data + compact('legends', 'cards', 'map', 'hero', 'homeSeo', 'lodging', 'faq');
    }
}
