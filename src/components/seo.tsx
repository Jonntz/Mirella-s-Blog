import Head from 'next/head'
import { useRouter } from 'next/router'
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from '@/lib/site'

const DEFAULT_DESC =
  'Conteúdo editorial de autoridade sobre gestão empresarial — finanças, estratégia, liderança, processos e mais.'

// Dimensões reais de /public/og-image.png (fallback quando a página não tem capa própria).
const DEFAULT_OG_WIDTH = 2048
const DEFAULT_OG_HEIGHT = 1170

type ArticleMeta = {
  /** Data de publicação em ISO (YYYY-MM-DD). */
  publishedTime: string
  author?: string
  tags?: string[]
}

type BreadcrumbEntry = { name: string; path: string }

export function Seo({
  title,
  description = DEFAULT_DESC,
  noIndex,
  ogType = 'website',
  image,
  imageWidth,
  imageHeight,
  article,
  breadcrumb,
}: {
  title?: string
  description?: string
  noIndex?: boolean
  ogType?: 'website' | 'article'
  /** URL (absoluta ou relativa ao site) da imagem de compartilhamento; padrão = /og-image.png. */
  image?: string
  /** Dimensões reais de `image`, em pixels — habilita og:image:width/height (recomendado por Facebook/LinkedIn). */
  imageWidth?: number
  imageHeight?: number
  /** Metadados extras para `ogType="article"` (posts). */
  article?: ArticleMeta
  /** Trilha para o schema.org BreadcrumbList (opcional). */
  breadcrumb?: BreadcrumbEntry[]
}) {
  const router = useRouter()
  const fullTitle = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} — Gestão Empresarial`

  // Canonical sem query/hash — paginação/ordenação (?page, ?sort) é client-side
  // e não deve gerar URLs indexadas separadas do conteúdo base.
  const cleanPath = router.asPath.split('?')[0].split('#')[0]
  const canonical = cleanPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`
  // `image` pode vir como caminho relativo (ex.: proxy /api/notion-image/…) — precisa
  // ser absoluto em og:image/twitter:image/JSON-LD.
  const ogImage = !image ? `${SITE_URL}/og-image.png` : image.startsWith('http') ? image : `${SITE_URL}${image}`
  const ogImageWidth = image ? imageWidth : DEFAULT_OG_WIDTH
  const ogImageHeight = image ? imageHeight : DEFAULT_OG_HEIGHT
  const ogImageType = image ? 'image/jpeg' : 'image/png'

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'pt-BR',
  }

  const articleJsonLd =
    ogType === 'article' && article
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description,
          image: ogImage,
          datePublished: article.publishedTime,
          dateModified: article.publishedTime,
          author: { '@type': 'Person', name: article.author ?? AUTHOR_NAME },
          publisher: {
            '@type': 'Organization',
            name: SITE_NAME,
            logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.ico` },
          },
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          ...(article.tags?.length ? { keywords: article.tags.join(', ') } : {}),
        }
      : null

  const breadcrumbJsonLd = breadcrumb?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumb.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          item: `${SITE_URL}${item.path}`,
        })),
      }
    : null

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:type" content={ogImageType} />
      {ogImageWidth && <meta property="og:image:width" content={String(ogImageWidth)} />}
      {ogImageHeight && <meta property="og:image:height" content={String(ogImageHeight)} />}
      <meta property="og:locale" content="pt_BR" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {ogType === 'article' && article?.publishedTime && (
        <meta property="article:published_time" content={article.publishedTime} />
      )}
      {ogType === 'article' && (
        <meta property="article:author" content={article?.author ?? AUTHOR_NAME} />
      )}
      {ogType === 'article' &&
        article?.tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      {articleJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
    </Head>
  )
}
