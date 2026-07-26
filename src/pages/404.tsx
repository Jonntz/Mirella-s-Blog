import type { GetStaticProps } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import type { PostSummary } from '@/lib/data/types'
import { getRecentPosts } from '@/lib/data'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Container } from '@/components/ui/container'
import { buttonClasses } from '@/components/ui/button'
import { useSearch } from '@/components/layout/search-context'

type Props = LayoutProps & { recent: PostSummary[] }

/** Campo de busca que abre o command palette (dentro do SearchProvider do Layout). */
function Search404Field() {
  const { open } = useSearch()
  return (
    <button
      type="button"
      onClick={open}
      className="flex h-[52px] w-full max-w-[440px] items-center gap-2.5 rounded-sm border border-border bg-surface px-4 text-left text-ink-muted transition-colors hover:border-accent"
    >
      <Search className="h-[17px] w-[17px] text-accent" aria-hidden />
      <span className="text-base">Buscar artigos…</span>
    </button>
  )
}

export default function NotFoundPage({ categories, recent }: Props) {
  return (
    <Layout categories={categories} minimalNav>
      <Seo title="Página não encontrada" noIndex />
      <Container className="flex max-w-prose flex-col items-center gap-6 pt-24 text-center">
        <span className="text-[88px] font-bold leading-none tracking-[-0.02em] text-primary sm:text-[120px] lg:text-[160px]">
          404
        </span>
        <h1 className="text-h1 font-bold text-ink">Esta página saiu do ar</h1>
        <p className="max-w-[44ch] text-lead italic leading-relaxed text-ink-muted">
          O link pode ter mudado de endereço. Busque pelo assunto ou volte para o início.
        </p>

        <Search404Field />

        <Link href="/" className={buttonClasses('primary', 'lg')}>
          Voltar para o início
        </Link>

        <div className="mt-12 w-full border-t border-border pt-10 text-left">
          <span className="mb-[18px] block text-caption font-medium uppercase tracking-[0.02em] text-ink-muted">
            Artigos recentes
          </span>
          <div className="flex flex-col gap-1">
            {recent.map((p) => (
              <Link
                key={p.slug}
                href={`/post/${p.slug}`}
                className="flex items-center gap-4 rounded-md p-3 text-ink transition-colors hover:bg-surface-alt"
              >
                <span className="ph h-12 w-[72px] flex-none rounded-sm" />
                <span className="flex flex-col gap-1">
                  <span className="text-base font-semibold leading-snug text-pretty">
                    {p.title}
                  </span>
                  <span className="text-small text-ink-muted">
                    {p.category.name} · {p.readingTime} min
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const [layout, recent] = await Promise.all([getLayoutProps(), getRecentPosts(3)])
  return { props: { ...layout, recent }, revalidate: REVALIDATE_SECONDS }
}
