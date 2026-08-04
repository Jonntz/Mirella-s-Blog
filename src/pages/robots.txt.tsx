import type { GetServerSideProps } from 'next'
import { SITE_URL } from '@/lib/site'

/** Sem output — o conteúdo é escrito diretamente na resposta em getServerSideProps. */
export default function Robots() {
  return null
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const body = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`
  res.setHeader('Content-Type', 'text/plain')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.write(body)
  res.end()

  return { props: {} }
}
