import type { PostSummary } from '@/lib/data/types'
import { PostCard } from './post-card'

export function PostGrid({ posts }: { posts: PostSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  )
}
