import { build } from 'astro';
import { parse } from 'parse5';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

process.env.TOTEM_BUILD = 'cms';
await build({});
const output = '.local/templates';
const content = JSON.parse(await readFile('src/data/site-content.json', 'utf8'));
const routes = [
  { path: '/', template: 'home' },
  { path: '/territory/', template: 'territory' },
  { path: '/information/', template: 'information' },
  ...content.cabins.map((c) => ({ path: '/domiki/' + c.slug + '/', template: 'cabin', id: c.id })),
];

function expression(path) {
  if (!/^[a-zA-Z]\w*(?:\.[\w-]+)*$/.test(path)) throw Error('Invalid CMS path ' + path);
  const [name, ...parts] = path.split('.');
  return name + parts.map((k) => "['" + k + "']").join('');
}

function compile(html) {
  if (/\{[{%#]/.test(html)) throw Error('Unexpected Twig source in Astro output');
  const changes = [];
  const fields = new Set();
  // Use source locations instead of reserializing SVG, inline CSS or script tags.
  function visit(node) {
    if (node.tagName === 'script' && node.attrs.some((a) => a.name === 'type' && a.value === 'module')) {
      const loc = node.sourceCodeLocation;
      changes.push([loc.startOffset, loc.startOffset, '{% if not editing %}']);
      changes.push([loc.endOffset, loc.endOffset, '{% endif %}']);
    }
    for (const { name, value } of node.attrs ?? []) {
      if (!name.startsWith('data-cms-')) continue;
      const loc = node.sourceCodeLocation;
      const attr = loc.attrs[name];
      let replacement = '';
      if (name === 'data-cms-if' || name === 'data-cms-each') {
        const [alias, collection] = value.split(':');
        const loop = name === 'data-cms-each';
        if (loop && !/^[a-zA-Z]\w*$/.test(alias)) throw Error('Invalid loop variable');
        const op = loop ? 'for ' + alias + ' in ' + expression(collection) : 'if ' + expression(value);
        changes.push([loc.startOffset, loc.startOffset, '{% ' + op + ' %}']);
        changes.push([loc.endOffset, loc.endOffset, loop ? '{% endfor %}' : '{% endif %}']);
      } else if (name === 'data-cms-slider') {
        replacement = '{% if ' + expression(value) + ' %}data-photo-slider{% endif %}';
      } else if (name === 'data-cms-edit') {
        const [type, path] = value.split(':');
        if (!/^[a-z]+$/.test(type) || !/^[\w.-]+$/.test(path)) throw Error('Invalid editable field');
        fields.add(value.replace(/__TT_VALUE_([\w.-]+?)__/g, '{$1}'));
        replacement =
          '{% if editing %}data-edit-type="' + type + '" data-edit-path="' + path + '"{% endif %}';
      } else {
        throw Error('Unregistered binding ' + name);
      }
      changes.push([attr.startOffset, attr.endOffset, replacement]);
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html, { sourceCodeLocationInfo: true }));
  for (const [start, end, value] of changes.sort((a, b) => b[0] - a[0])) {
    html = html.slice(0, start) + value + html.slice(end);
  }
  html = html.replace(/__TT_(VALUE|JSON)_([\w.-]+?)__/g, (_, mode, path) => {
    return '{{ ' + expression(path) + (mode === 'JSON' ? '|script_json' : '') + ' }}';
  });
  if (/__TT_|data-cms-|<\?php|__TOTEM_PHP_|\/domiki-totem\//.test(html)) {
    throw Error('Unresolved markers or demo URL');
  }
  return { html, fields: [...fields] };
}

const templates = new Map();
for (const route of routes) {
  const src = await readFile(join('.local/astro', route.path, 'index.html'), 'utf8');
  const result = compile(src);
  const first = templates.get(route.template);
  if (first && first.html !== result.html) {
    const i = Array.from(first.html).findIndex((c, i) => result.html[i] !== c);
    throw Error('Unbound cabin-specific HTML on ' + route.path + ': ' + result.html.slice(i - 40, i + 100));
  }
  templates.set(route.template, result);
}
if ([...templates.values()].some((t) => !t.fields.length)) {
  throw Error('Missing CMS bindings');
}
await mkdir(output, { recursive: true });
for (const [name, { html }] of templates) await writeFile(join(output, name + '.twig'), html);
const fields = Object.fromEntries([...templates].map(([key, result]) => [key, result.fields]));
await writeFile(join(output, 'manifest.json'), JSON.stringify({ routes, fields }, null, 2));
await writeFile(join(output, 'base.json'), JSON.stringify(content));
console.log('CMS:', templates.size, 'templates for', routes.length, 'routes');
