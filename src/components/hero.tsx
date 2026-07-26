import Link from 'next/link'
import type { PostSummary } from '@/lib/data/types'
import { Container } from '@/components/ui/container'
import { Cover } from '@/components/ui/cover'
import { CategoryBadge } from '@/components/ui/badge'
import { buttonClasses } from '@/components/ui/button'
import { AuthorAvatar } from '@/components/author-avatar'
import { formatDateLong, formatReadingTime } from '@/lib/utils/format'

/** Hero da home — post em destaque (split 55/45 no desktop, empilhado no mobile). */
export function Hero({ post }: { post: PostSummary }) {
  return (
    <section className="border-b border-border bg-surface-alt">
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-8 lg:grid-cols-[55fr_45fr]">
          <Cover
            cover={post.cover}
            label="capa do post em destaque · 16:9"
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="aspect-[16/10] w-full overflow-hidden rounded-xl"
          />
          <div className="flex flex-col gap-5 lg:pl-2">
            <CategoryBadge
              name={post.category.name}
              href={`/categoria/${post.category.slug}`}
              className="self-start"
            />
            <h1 className="text-display font-bold text-ink text-pretty">
              {post.title}
            </h1>
            <p className="max-w-[46ch] text-lead italic text-ink-muted text-pretty">
              {post.excerpt}
            </p>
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
            <Link
              href={`/post/${post.slug}`}
              className={buttonClasses('primary', 'lg', 'self-start')}
            >
              Ler artigo
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}
