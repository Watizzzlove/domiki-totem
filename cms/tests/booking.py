"""Headless integration test. Isolated CMS, local static files and intercepted booking URLs."""
import json
import os
import secrets
import socket
import subprocess
import tempfile
import time
from copy import deepcopy
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


root = Path.cwd()
manifest = json.loads((root / '.local/templates/manifest.json').read_text(encoding='utf8'))
config = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {demoConfig} from './scripts/bnovo.mjs'; process.stdout.write(JSON.stringify(demoConfig()))"
]))
assert config and config['bnovo']['openInNewTab'], 'This fixture requires an enabled module opening in a new tab'
settings = config['bnovo']
endpoint = settings['bookingBaseUrl'].rstrip('/') + '/rooms/index/' + settings['uid']
flags = getattr(subprocess, 'CREATE_NO_WINDOW', 0)


def configure(context, panel):
    page = context.new_page()
    page.set_default_timeout(12000)
    page.goto(panel)
    password = secrets.token_urlsafe(24)
    for name in ['password', 'repeat']:
        page.locator(f'input[name={name}]').fill(password)
    page.locator('button.primary').click()
    expect(page.locator('#pages button')).to_have_count(7)
    page.locator('[data-action=booking]').click()
    page.locator('[name="booking.bnovo.enabled"]').check()
    for key in ['bookingBaseUrl', 'uid']:
        page.locator(f'[name="booking.bnovo.{key}"]').fill(settings[key])
    page.locator('[name="booking.bnovo.lang"]').select_option(settings['lang'])
    for cabin, value in config['rooms'].items():
        page.locator(f'[name="cabins.{cabin}.bnovoRoomId"]').fill(value)
    for field, value in config['limits'].items():
        page.locator(f'[name="booking.limits.{field}"]').fill(str(value))
    with page.expect_response(panel + 'save') as saved:
        page.locator('#apply').click()
    assert saved.value.status == 200
    draft = saved.value.json()['draft']
    assert draft['booking']['bnovo'] == settings
    headers = {'X-CSRF-Token': page.locator('meta[name=csrf]').get_attribute('content')}
    for key, invalid in [('bookingBaseUrl', 'https://other.invalid'), ('uid', 'not-a-uuid'), ('id', '0')]:
        data = deepcopy(draft)
        if key == 'id':
            data['cabins']['cabin-50']['bnovoRoomId'] = invalid
        else:
            data['booking']['bnovo'][key] = invalid
        assert context.request.post(panel + 'save', data=data, headers=headers).status == 422
    assert context.request.get(panel + 'state').json()['draft'] == draft
    result = context.request.post(panel + 'publish', headers=headers, data={'revision': draft['revision']})
    assert result.status == 200 and result.json()['published'] == draft
    page.close()
    print('PASS CMS setup, settings form, rejected URL/UID/category, unchanged draft, publish')


def check_link(call, params):
    url, target, features = call
    assert target == '_blank' and set(features.split(',')) == {'noopener', 'noreferrer'}
    parts = urlsplit(url)
    assert parts._replace(query='').geturl() == endpoint
    assert parse_qs(parts.query, keep_blank_values=True, strict_parsing=True) == {
        key: [value] for key, value in {'lang': settings['lang'], **params}.items()
    }


def check_form(page):
    # Use next month to include both single-digit days and year rollovers.
    result = page.evaluate("""() => {
      const click = selector => document.querySelector(selector).click();
      const submit = () => document.querySelector('[data-booking-search]').requestSubmit();
      window.calls = [];
      submit();
      click('[data-cal-next]');
      click('.cal-day');
      submit();
      const missingEnd = document.querySelector('[data-cal-mode=checkOut]').ariaSelected;
      document.querySelectorAll('.cal-day')[3].click();
      submit();
      click('[data-booking-trigger=guests]');
      click('[data-adults-inc]');
      click('[data-children-inc]');
      submit();
      const missingAge = !!document.querySelector('.child-age-chip');
      click('.child-age-chip');
      click('[data-children-inc]');
      document.querySelectorAll('.child-age-chip')[7].click();
      submit();
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const suffix = String(next.getMonth()+1).padStart(2, '0') + '-' + next.getFullYear();
      const valid = {checkIn: next, checkOut: new Date(+next + 172800000), adults: 2, childrenAges: []};
      const rejected = [
        {checkOut: null}, {checkOut: next}, {checkIn: new Date(0)}, {checkIn: new Date(NaN)},
        {checkIn: valid.checkOut, checkOut: next}, {adults: 0}, {adults: 1.5}, {adults: 99},
        {childrenAges: [null]}, {childrenAges: [18]}, {childrenAges: [-1]}, {childrenAges: [2.5]},
        {adults: 6, childrenAges: [3]}, {onlyRooms: ''}, {onlyRooms: '1&lang=en'}
      ].every(change => window.TotemBooking.buildBnovoUrl({...valid, ...change}) === null);
      return {missingEnd, missingAge, calls, suffix, rejected};
    }""")
    assert result['missingEnd'] == 'true' and result['missingAge'] and result['rejected']
    assert len(result['calls']) == 2
    dates = {'dfrom': '01-' + result['suffix'], 'dto': '04-' + result['suffix']}
    check_link(result['calls'][0], dict(dates, adults='2', children='[]'))
    check_link(result['calls'][1], dict(dates, adults='3', children='[0,7]'))


def check_pages(context, base, label):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script('window.calls = []; window.open = (...args) => window.calls.push(args);')
    total = direct = 0
    for route in manifest['routes']:
        page.set_viewport_size({'width': 390 if route['path'] == '/' else 1366, 'height': 850})
        assert page.goto(base + route['path'], wait_until='domcontentloaded').ok
        page.wait_for_function('!!window.TotemBooking', timeout=7000)
        assert page.evaluate("""() => [...document.links].every(a =>
          !(/^https?:$/.test(a.protocol) && a.origin !== location.origin || a.target === '_blank')
          || (a.relList.contains('noopener') && a.relList.contains('noreferrer')))""")
        for action in ['booking-open', 'cabin-direct']:
            calls = page.locator(f'[data-booking-action="{action}"]').evaluate_all("""buttons => buttons.map(btn => {
              const start = calls.length;
              btn.click();
              if (calls.length !== start + 1) throw Error('Expected exactly one booking URL per button');
              return calls.at(-1);
            })""")
            if action == 'cabin-direct':
                assert len(calls) == (2 if 'id' in route else 0)
                direct += len(calls)
            else:
                assert len(calls) >= 2
            for call in calls:
                check_link(call, {'onlyrooms': config['rooms'][route['id']]} if action == 'cabin-direct' else {})
            total += len(calls)
        if route['path'] == '/':
            check_form(page)
    assert not errors, errors
    assert direct == 8
    page.close()
    print(f'PASS {label}: 7 pages, {total} buttons ({direct} filtered), dates, guests and external links')


def demo_asset(route):
    path = urlsplit(route.request.url).path.removeprefix('/domiki-totem/')
    folder = (root / 'dist').resolve()
    file = (folder / path / 'index.html' if not path or path.endswith('/') else folder / path).resolve()
    if file.is_relative_to(folder) and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


with tempfile.TemporaryDirectory(dir=root / '.local', prefix='booking-') as storage:
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        address = '127.0.0.1:' + str(sock.getsockname()[1])
    env = dict(os.environ, TOTEM_STORAGE=storage, TOTEM_PANEL_PATH='/booking-test-panel/')
    server = subprocess.Popen(['php', '-S', address, '-t', 'cms/public', 'cms/router.php'],
                              env=env, stderr=subprocess.DEVNULL, creationflags=flags)
    try:
        time.sleep(0.5)
        assert server.poll() is None
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', headless=True)
            context = browser.new_context(timezone_id='Europe/Moscow', viewport={'width': 1366, 'height': 850})
            context.route('https://**', lambda r: r.abort())
            context.route('https://demo.test/domiki-totem/**', demo_asset)
            local = 'http://' + address
            configure(context, local + env['TOTEM_PANEL_PATH'])
            check_pages(context, local, 'production')
            check_pages(context, 'https://demo.test/domiki-totem', 'demo')
            browser.close()
    finally:
        server.terminate()
        server.wait()
