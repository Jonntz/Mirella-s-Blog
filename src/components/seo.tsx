import Head from 'next/head'

const SITE_NAME = "Mirella's"
const DEFAULT_DESC =
  'Conteúdo editorial de autoridade sobre gestão empresarial — finanças, estratégia, liderança, processos e mais.'

export function Seo({
  title,
  description = DEFAULT_DESC,
  noIndex,
  ogType = 'website',
}: {
  title?: string
  description?: string
  noIndex?: boolean
  ogType?: 'website' | 'article'
}) {
  const fullTitle = title
    ? `${title} · ${SITE_NAME}`
    : `${SITE_NAME} — Gestão Empresarial`
  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta name="twitter:card" content="summary_large_image" />
      {noIndex && <meta name="robots" content="noindex" />}
    </Head>
  )
}
