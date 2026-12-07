/**
 * Resolves icon & preview paths transparently to either local /public assets
 * or an external Cloudflare R2 CDN domain when PUBLIC_MEDIA_BASE_URL is configured.
 */
export function mediaUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  const base = (import.meta.env.PUBLIC_MEDIA_BASE_URL || '').replace(/\/$/, '');
  if (!base) return assetPath;
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${base}${normalized}`;
}

export function absoluteAssetUrl(assetPath: string, siteOrigin: string): string {
  const resolved = mediaUrl(assetPath);
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
    return resolved;
  }
  return `${siteOrigin.replace(/\/$/, '')}${resolved.startsWith('/') ? resolved : `/${resolved}`}`;
}
