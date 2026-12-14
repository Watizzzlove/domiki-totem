export function withBase(path: string): string {
  if (!path || !path.startsWith('/')) return path;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  if (!base) return path;
  if (path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}

export function prefixAssetPathsDeep<T>(value: T): T {
  if (typeof value === 'string') {
    if (
      value.startsWith('/assets/') ||
      value.startsWith('/fonts/') ||
      value.startsWith('/documents/')
    ) {
      return withBase(value) as T;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => prefixAssetPathsDeep(item)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = prefixAssetPathsDeep(v);
    }
    return out as T;
  }
  return value;
}
