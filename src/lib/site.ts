/** Constantes globais do site (links externos, contato). */
export const LINKEDIN_URL =
  'https://www.linkedin.com/in/mirella-ferreira-de-oliveira-ge-mkt/'

/**
 * URL canônica de produção (sem barra final) — usada em canonical, sitemap,
 * robots.txt e URLs absolutas de Open Graph/JSON-LD.
 * Defina `NEXT_PUBLIC_SITE_URL` no ambiente de deploy; sem ela, cai no
 * fallback abaixo (correto só em dev local).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
).replace(/\/+$/, '')

/**
 * URL canônica de uma rota (sem query/hash) — a mesma usada em canonical/og:url.
 * Paginação/ordenação (?page, ?sort) é client-side e não gera URL própria.
 */
export function canonicalUrl(asPath: string): string {
  const path = asPath.split('?')[0].split('#')[0]
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

export const SITE_NAME = "Mirella's"
export const AUTHOR_NAME = 'Mirella Ferreira de Oliveira'

/** Dimensões fixas da imagem de compartilhamento gerada em /api/og-image/[slug]. */
export const OG_IMAGE_WIDTH = 768
export const OG_IMAGE_HEIGHT = 512
