import Link from 'next/link'
import type { PostSummary } from '@/lib/data/types'
import { Cover } from '@/components/ui/cover'
import { formatDateShort } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'

export function PostCard({
  post,
  compact = false,
}: {
  post: PostSummary
  compact?: boolean
}) {
  return (
    <Link
      href={`/post/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface text-ink transition-[transform,box-shadow,color] duration-[250ms] ease-apple hover:-translate-y-1 hover:text-primary hover:shadow-hover"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <Cover
          cover={post.cover}
          label="capa 16:9"
          className="absolute inset-0 h-full w-full"
          imgClassName="transition-transform duration-[250ms] ease-apple group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[var(--badge-bg)] px-2.5 py-1 text-caption font-medium uppercase tracking-[0.02em] text-primary">
          {post.category.name}
        </span>
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-h4 font-semibold leading-snug">
          {post.title}
        </h3>
        {!compact && (
          <p className="line-clamp-2 text-small leading-normal text-ink-muted">
            {post.excerpt}
          </p>
        )}
        <div
          className={cn(
            'flex items-center gap-2 text-small text-ink-muted',
            compact ? 'mt-1' : 'mt-2 border-t border-border pt-3'
          )}
        >
          <span>{formatDateShort(post.date)}</span>
          <span className="h-[3px] w-[3px] rounded-full bg-primary" aria-hidden />
          <span>{post.readingTime} min</span>
        </div>
      </div>
    </Link>
  )
}
