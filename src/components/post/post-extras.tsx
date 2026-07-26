import type { PostSummary } from '@/lib/data/types'
import { Tag } from '@/components/ui/badge'
import { Container } from '@/components/ui/container'
import { PostCard } from '@/components/post-card'
import { AuthorAvatar } from '@/components/author-avatar'

/** Tags ao final do conteúdo (design-system §7.5). */
export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null
  return (
    <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-7">
      {tags.map((t) => (
        <Tag key={t} label={t} />
      ))}
    </div>
  )
}

/** Bio da autora (bloco opcional). */
export function AuthorBio({ author }: { author: string }) {
  return (
    <div className="mt-9 flex items-start gap-[18px] rounded-lg bg-surface-alt p-6">
      <AuthorAvatar size={86} className="ring-1 ring-border" />
      <div className="flex flex-col gap-1.5">
        <span className="text-h3 font-semibold">{author}</span>
        <span className="text-medium leading-relaxed text-cafe">
          Bacharel em Gestão Empresarial. Escreve aqui semanalmente sobre Marketing,
          Finanças e as Decisões que ninguém coloca no organograma.
        </span>
      </div>
    </div>
  )
}

/** Posts relacionados — 3 cards compactos. */
export function RelatedPosts({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) return null
  return (
    <Container className="pt-16 sm:pt-20 lg:pt-24">
      <h2 className="mb-7 text-h2 font-semibold text-ink">Posts Relacionados</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {posts.map((p) => (
          <PostCard key={p.slug} post={p} compact />
        ))}
      </div>
    </Container>
  )
}
