export const SITE_NAME = 'Hora por Extenso';
export const SITE_TITLE = 'Conversor de Horas e Minutos por Extenso | Hora por Extenso';
export const SITE_DESCRIPTION = 'Converta horas e minutos por extenso em português, inclusive durações de até 999 horas e 59 minutos. Conversor online gratuito: digite 125:30 e copie o resultado.';
export const SOCIAL_IMAGE = '/social-preview.jpg';

/**
 * Resolve the production URL at build time. SITE_URL is an explicit override;
 * Vercel supplies the production hostname independently of the preview URL.
 * @param {{SITE_URL?: string, VERCEL_PROJECT_PRODUCTION_URL?: string, VERCEL_ENV?: string}} [env]
 */
export function getSeoSettings(env = process.env) {
  const configured = env.SITE_URL?.trim();
  const host = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = configured || (host ? `https://${host}` : '');
  let siteUrl = null;

  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === 'https:' && !url.username && !url.password &&
          !url.port && url.pathname === '/' && !url.search && !url.hash &&
          url.hostname !== 'localhost' && url.hostname.includes('.')) {
        siteUrl = url.origin;
      }
    } catch {
      // Without a verified configuration, avoid publishing an incorrect canonical.
    }
  }

  const isIndexable = Boolean(siteUrl) &&
    env.VERCEL_ENV !== 'preview' && env.VERCEL_ENV !== 'development';
  return { siteUrl, isIndexable };
}

/** @param {string | null} siteUrl */
export function getWebApplicationSchema(siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    ...(siteUrl ? { url: `${siteUrl}/` } : {}),
    inLanguage: 'pt-BR',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Qualquer sistema com navegador web compatível',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    author: { '@type': 'Person', name: 'Hudson Lima' },
  };
}
