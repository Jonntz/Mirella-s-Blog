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

export const SITE_NAME = "Mirella's"
export const AUTHOR_NAME = 'Mirella Ferreira de Oliveira'
