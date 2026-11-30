const DEFAULT_APP_ORIGIN = 'https://tiriscode.com/dhamet';

function parseAppOrigin(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
    return { host: url.host, origin: url.origin + url.pathname.replace(/\/+$/, '') };
  } catch (_) {
    return null;
  }
}

export function allowedAppOrigins(env) {
  const canonical = parseAppOrigin(env && env.APP_ORIGIN) || parseAppOrigin(DEFAULT_APP_ORIGIN);
  const byHost = new Map([[canonical.host, canonical.origin]]);
  String((env && env.APP_ALLOWED_ORIGINS) || '').split(',').map(parseAppOrigin).forEach((entry) => {
    if (entry && !byHost.has(entry.host)) byHost.set(entry.host, entry.origin);
  });
  return { canonical: canonical.origin, byHost };
}

export function trustedAppOrigin(request, env) {
  const { canonical, byHost } = allowedAppOrigins(env);
  try {
    return byHost.get(new URL(request.url).host) || canonical;
  } catch (_) {
    return canonical;
  }
}
