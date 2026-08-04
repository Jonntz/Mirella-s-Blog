import type { GetStaticPaths, GetStaticProps } from 'next'
import type { Category, PostSummary } from '@/lib/data/types'
import {
  getCategories,
  getCategoryBySlug,
  getPosts,
  DEFAULT_PAGE_SIZE,
} from '@/lib/data'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Container } from '@/components/ui/container'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { PostGrid } from '@/components/post-grid'
import { Pagination } from '@/components/ui/pagination'
import { usePagedPosts } from '@/components/feed/use-paged-posts'

type Props = LayoutProps & {
  category: Category
  posts: PostSummary[]
  total: number
}

export default function CategoryPage({ categories, category, posts, total }: Props) {
  // Sem ordenação nesta tela (conforme design) — apenas paginação.
  const { items, page, totalPages, hrefForPage } = usePagedPosts(
    posts,
    DEFAULT_PAGE_SIZE,
    false
  )

  return (
    <Layout categories={categories}>
      <Seo
        title={category.name}
        description={category.description}
        breadcrumb={[
          { name: 'Início', path: '/' },
          { name: 'Categorias', path: '/categorias' },
          { name: category.name, path: `/categoria/${category.slug}` },
        ]}
      />

      <Container className="pt-10">
        <Breadcrumb
          items={[
            { label: 'Início', href: '/' },
            { label: 'Categorias', href: '/categorias' },
            { label: category.name },
          ]}
        />
        <div className="mt-7 border-b border-border pb-7">
          <h1 className="mb-3.5 text-h1 font-bold text-ink">{category.name}</h1>
          <p className="mb-4 max-w-[62ch] text-lead italic leading-relaxed text-ink-muted text-pretty">
            {category.description}
          </p>
          <span className="inline-block rounded-full bg-[var(--badge-tint)] px-3 py-1.5 text-caption font-medium uppercase tracking-[0.02em] text-primary">
            {total} {total === 1 ? 'artigo' : 'artigos'}
          </span>
        </div>
      </Container>

      <Container className="pt-9">
        <PostGrid posts={items} />
      </Container>

      <Container className="pt-12">
        <Pagination page={page} totalPages={totalPages} hrefForPage={hrefForPage} />
      </Container>
    </Layout>
  )
}

export const getStaticPaths: GetStaticPaths = async () => {
  const categories = await getCategories()
  return {
    paths: categories.map((c) => ({ params: { slug: c.slug } })),
    fallback: 'blocking',
  }
}

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = params?.slug as string
  const category = await getCategoryBySlug(slug)
  if (!category) return { notFound: true, revalidate: REVALIDATE_SECONDS }

  const [layout, result] = await Promise.all([
    getLayoutProps(),
    getPosts({ categorySlug: slug, pageSize: 1000 }),
  ])
  return {
    props: { ...layout, category, posts: result.items, total: result.total },
    revalidate: REVALIDATE_SECONDS,
  }
}
