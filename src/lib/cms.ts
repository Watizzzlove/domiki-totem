import { withBase } from './base';

export function homeHeroImage(src: string) {
  const small = withBase('/assets/photos/hero-main-800.webp');
  const medium = withBase('/assets/photos/hero-main-1440.webp');
  return {
    src: field('hero.backgroundImage.src', src),
    srcset: field('hero.backgroundImage.srcset', `${small} 800w, ${medium} 1440w, ${src} 2560w`),
  };
}

// Only the private export emits tokens. Demo HTML uses normal Astro escaping.
export const exporting = import.meta.env.TOTEM_CMS === true;

export function field(path: string, value: string | number): string {
  return exporting ? `__TT_VALUE_${path}__` : String(value);
}

export function jsonField(path: string, value: unknown): string {
  return exporting
    ? `__TT_JSON_${path}__`
    : JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}

export function edit(type: 'yandex' | 'map' | 'documents' | 'text' | 'heading' | 'price' | 'image' | 'gallery' | 'list', path: string) {
  return exporting ? `${type}:${path}` : undefined;
}

// Keep one structural example for each Twig loop, even when the list is empty.
export function examples<T>(items: T[], example: T): T[] {
  return exporting ? [example] : items;
}
