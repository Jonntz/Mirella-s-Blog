import type { GetServerSideProps } from 'next'
import { getAllPostSummaries, getCategories } from '@/lib/data'
import { SITE_URL } from '@/lib/site'

type UrlEntry = {
  loc: string
  lastmod?: string
  changefreq: 'daily' | 'weekly'
  priority: string
}

const STATIC_ENTRIES: { path: string; changefreq: 'daily' | 'weekly'; priority: string }[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/posts', changefreq: 'daily', priority: '0.8' },
  { path: '/categorias', changefreq: 'weekly', priority: '0.6' },
  { path: '/sobre', changefreq: 'weekly', priority: '0.5' },
]

function xmlEscape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function toXml(urls: UrlEntry[]): string {
  const items = urls
    .map(
      (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`
}

/** Sem output — o conteúdo é escrito diretamente na resposta em getServerSideProps. */
export default function SiteMap() {
  return null
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [posts, categories] = await Promise.all([getAllPostSummaries(), getCategories()])

  const urls: UrlEntry[] = [
    ...STATIC_ENTRIES.map((e) => ({ loc: `${SITE_URL}${e.path}`, changefreq: e.changefreq, priority: e.priority })),
    ...categories.map((c) => ({
      loc: `${SITE_URL}/categoria/${c.slug}`,
      changefreq: 'weekly' as const,
      priority: '0.6',
    })),
    ...posts.map((p) => ({
      loc: `${SITE_URL}/post/${p.slug}`,
      lastmod: p.date,
      changefreq: 'weekly' as const,
      priority: '0.7',
    })),
  ]

  res.setHeader('Content-Type', 'application/xml')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.write(toXml(urls))
  res.end()

  return { props: {} }
}
