import type { GetStaticProps } from 'next'
import Link from 'next/link'
import type { PostSummary } from '@/lib/data/types'
import { getAllPostSummaries, DEFAULT_PAGE_SIZE } from '@/lib/data'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Container } from '@/components/ui/container'
import { PostGrid } from '@/components/post-grid'
import { Pagination } from '@/components/ui/pagination'
import { SortSelect } from '@/components/ui/sort-select'
import { PostGridSkeleton } from '@/components/ui/skeleton'
import { usePagedPosts } from '@/components/feed/use-paged-posts'

type Props = LayoutProps & { posts: PostSummary[]; total: number }

export default function PostsPage({ categories, posts, total }: Props) {
  const { items, page, totalPages, sort, setSort, hrefForPage } = usePagedPosts(
    posts,
    DEFAULT_PAGE_SIZE
  )

  return (
    <Layout categories={categories}>
      <Seo
        title="Todos os Artigos"
        description="Todos os artigos do Mirella's sobre gestão, finanças e operação de empresas."
      />

      <Container className="pt-16 sm:pt-20 lg:pt-24">
        <h1 className="mb-3 text-h1 font-bold text-ink">Todos os Artigos</h1>
        <p className="text-lead italic text-ink-muted">
          {total} artigos publicados sobre gestão, finanças e operação de empresas.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-border pb-7">
          <span className="mr-2 text-caption font-medium uppercase tracking-[0.02em] text-ink-muted">
            Filtrar
          </span>
          <span className="inline-flex h-9 items-center rounded-full bg-primary-fill px-3.5 text-small text-white">
            Todas
          </span>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/categoria/${c.slug}`}
              className="inline-flex h-9 items-center rounded-full border border-primary px-3.5 text-small text-cafe transition-colors hover:bg-surface-alt"
            >
              {c.name}
            </Link>
          ))}
          <SortSelect value={sort} onChange={setSort} />
        </div>
      </Container>

      <Container className="pt-9">
        {items.length > 0 ? (
          <PostGrid posts={items} />
        ) : (
          <PostGridSkeleton count={6} />
        )}
      </Container>

      <Container className="pt-12">
        <Pagination page={page} totalPages={totalPages} hrefForPage={hrefForPage} />
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const [layout, posts] = await Promise.all([getLayoutProps(), getAllPostSummaries()])
  return {
    props: { ...layout, posts, total: posts.length },
    revalidate: REVALIDATE_SECONDS,
  }
}
