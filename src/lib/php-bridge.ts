/**
 * Bridges build-time Astro templates and runtime PHP JSON rendering.
 *
 * In static/dev mode, returns the literal value from site-content.json.
 * During PHP production builds (`TOTEM_TARGET=php`), emits marker tokens that
 * `scripts/postbuild-php.mjs` turns into XSS-safe PHP echo expressions reading
 * `data/site-content.json` on every request.
 */

const nodeTarget =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.TOTEM_TARGET === 'php';
const IS_PHP_BUILD = import.meta.env.TOTEM_TARGET === 'php' || nodeTarget;

export type BindEscapeMode = 'html' | 'attr' | 'url' | 'nl2br' | 'json' | 'raw_json';

export function phpBind(path: string, fallback: string, mode: BindEscapeMode = 'html'): string {
  if (!IS_PHP_BUILD) {
    return fallback;
  }
  return `__TOTEM_PHP_START__${mode}|${path}__TOTEM_PHP_END__`;
}

export function phpBindJson(path: string, fallbackValue: unknown): string {
  const serialized = JSON.stringify(fallbackValue)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
  if (!IS_PHP_BUILD) {
    return serialized;
  }
  return `__TOTEM_PHP_START__json|${path}__TOTEM_PHP_END__`;
}

export function isPhpBuild(): boolean {
  return IS_PHP_BUILD;
}
