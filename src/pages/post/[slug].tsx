import { useMemo, useRef } from 'react'
import type { GetStaticPaths, GetStaticProps } from 'next'
import type { Post, PostSummary } from '@/lib/data/types'
import { getAllPostSlugs, getPostBySlug, getRelatedPosts } from '@/lib/data'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from '@/lib/site'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Container } from '@/components/ui/container'
import { Cover } from '@/components/ui/cover'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { CategoryBadge } from '@/components/ui/badge'
import { AuthorAvatar } from '@/components/author-avatar'
import { formatDateLong, formatReadingTime } from '@/lib/utils/format'
import { useReadingProgress } from '@/components/post/use-reading-progress'
import { ReadingProgress } from '@/components/post/reading-progress'
import { ArticleBody } from '@/components/post/article-body'
import { TocSidebar, TocAccordion } from '@/components/post/toc'
import { ShareRail, ShareRow } from '@/components/post/share'
import { TagList, AuthorBio, RelatedPosts } from '@/components/post/post-extras'

type Props = LayoutProps & { post: Post; related: PostSummary[] }

export default function PostPage({ categories, post, related }: Props) {
  const articleRef = useRef<HTMLDivElement>(null)
  const headingIds = useMemo(() => post.toc.map((t) => t.id), [post.toc])
  const { progress, activeId } = useReadingProgress(articleRef, headingIds)

  return (
    <Layout categories={categories}>
      <Seo
        title={post.title}
        description={post.excerpt}
        ogType="article"
        image={post.cover.src ? `/api/og-image/${post.slug}` : undefined}
        imageWidth={post.cover.src ? OG_IMAGE_WIDTH : undefined}
        imageHeight={post.cover.src ? OG_IMAGE_HEIGHT : undefined}
        article={{ publishedTime: post.date, author: post.author, tags: post.tags }}
        breadcrumb={[
          { name: 'Início', path: '/' },
          { name: post.category.name, path: `/categoria/${post.category.slug}` },
          { name: post.title, path: `/post/${post.slug}` },
        ]}
      />
      <ReadingProgress progress={progress} />

      <article>
        <Container className="pt-9">
          <Breadcrumb
            items={[
              { label: 'Início', href: '/' },
              { label: post.category.name, href: `/categoria/${post.category.slug}` },
              { label: post.title, truncate: true },
            ]}
          />

          <header className="mt-8 flex max-w-[860px] flex-col gap-[18px]">
            <CategoryBadge
              name={post.category.name}
              href={`/categoria/${post.category.slug}`}
              className="self-start"
            />
            <h1 className="text-display font-bold text-ink text-pretty">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-small text-ink-muted">
              <span className="inline-flex items-center gap-2">
                <AuthorAvatar size={24} />
                {post.author}
              </span>
              <span className="h-[3px] w-[3px] rounded-full bg-primary" aria-hidden />
              <span>{formatDateLong(post.date)}</span>
              <span className="h-[3px] w-[3px] rounded-full bg-primary" aria-hidden />
              <span>{formatReadingTime(post.readingTime, true)}</span>
            </div>
          </header>

          <Cover
            cover={post.cover}
            label="capa do artigo · full-width"
            priority
            sizes="(max-width: 1280px) 100vw, 1184px"
            className="mt-8 aspect-[21/9] w-full overflow-hidden rounded-xl"
          />
        </Container>

        {/* Mobile: TOC em acordeão + compartilhamento em linha */}
        <Container className="mt-7 flex flex-col gap-5 lg:hidden">
          <TocAccordion items={post.toc} activeId={activeId} />
          <ShareRow title={post.title} />
        </Container>

        <Container className="pt-12 sm:pt-16 lg:pt-20">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[64px_minmax(0,720px)_1fr]">
            <ShareRail title={post.title} />
            <div ref={articleRef} className="max-w-prose">
              <ArticleBody lead={post.excerpt} blocks={post.content} />
              <TagList tags={post.tags} />
              <AuthorBio author={post.author} />
            </div>
            <TocSidebar
              items={post.toc}
              activeId={activeId}
              progressPct={Math.round(progress * 100)}
            />
          </div>
        </Container>

        <RelatedPosts posts={related} />
      </article>
    </Layout>
  )
}

export const getStaticPaths: GetStaticPaths = async () => {
  const slugs = await getAllPostSlugs()
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: 'blocking',
  }
}

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = params?.slug as string
  const post = await getPostBySlug(slug)
  if (!post) return { notFound: true, revalidate: REVALIDATE_SECONDS }

  const [layout, related] = await Promise.all([
    getLayoutProps(),
    getRelatedPosts(post, 3),
  ])
  return {
    props: { ...layout, post, related },
    revalidate: REVALIDATE_SECONDS,
  }
}
