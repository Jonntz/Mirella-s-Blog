/** @type {import('next').NextConfig} */

// CSP: 'unsafe-inline' em script/style é necessário porque o Next injeta o
// script anti-FOUC (_document) e os dados de hidratação inline; sem um
// pipeline de nonce por request (incompatível com ISR simples), isso é o
// piso seguro possível. Ainda assim bloqueia carregar script/imagem/estilo
// de qualquer origem de terceiros não listada.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://s3.us-west-2.amazonaws.com https://prod-files-secure.s3.us-west-2.amazonaws.com https://www.notion.so https://images.unsplash.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
]

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // Notion file URLs (S3) e imagens do Unsplash usadas em capas.
    // As URLs de arquivo do Notion expiram — em produção, considerar proxy/cache (ver design-system §12).
    remotePatterns: [
      { protocol: 'https', hostname: 's3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 'www.notion.so' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // Next já cacheia /_next/static automaticamente; isto cobre os
        // estáticos servidos direto de /public (sem cache por padrão).
        source: '/:file(favicon.ico|og-image.png|avatar.png|notion.png|vercel-and-notion.png)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, must-revalidate' }],
      },
    ]
  },
}

module.exports = nextConfig
