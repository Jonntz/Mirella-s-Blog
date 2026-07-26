import type { GetStaticProps } from 'next'
import Link from 'next/link'
import type { PostSummary } from '@/lib/data/types'
import {
  getFeaturedPost,
  getRecentPosts,
  HOME_FEED_SIZE,
} from '@/lib/data'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Hero } from '@/components/hero'
import { PostGrid } from '@/components/post-grid'
import { Container } from '@/components/ui/container'
import { buttonClasses } from '@/components/ui/button'

type Props = LayoutProps & {
  featured: PostSummary | null
  recent: PostSummary[]
}

export default function HomePage({ categories, featured, recent }: Props) {
  return (
    <Layout categories={categories}>
      <Seo />
      {featured && <Hero post={featured} />}

      <Container className="pt-16 sm:pt-20 lg:pt-24">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-h2 font-semibold text-ink">Publicações Recentes</h2>
          <span className="text-small text-ink-muted">Atualizado semanalmente</span>
        </div>
      </Container>

      <Container className="pt-9">
        <PostGrid posts={recent} />
      </Container>

      <Container className="flex justify-center pt-10">
        <Link href="/posts" className={buttonClasses('secondary', 'lg')}>
          Ver todos os artigos
          <span className="text-accent" aria-hidden>
            →
          </span>
        </Link>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const [layout, featured] = await Promise.all([getLayoutProps(), getFeaturedPost()])
  const recent = await getRecentPosts(HOME_FEED_SIZE, featured?.slug)
  return {
    props: { ...layout, featured, recent },
    revalidate: REVALIDATE_SECONDS,
  }
}
