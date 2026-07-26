import { cn } from '@/lib/utils/cn'

/** Bloco base de skeleton (pulso de opacidade sobre Areia Clara). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-surface-alt', className)} />
}

export function PostCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <Skeleton className="aspect-[16/9] rounded-none" />
      <div className="flex flex-col gap-2.5 p-4">
        <Skeleton className="h-3.5 w-[92%]" />
        <Skeleton className="h-3.5 w-[68%]" />
        <Skeleton className="mt-1 h-3 w-full" />
        <Skeleton className="mt-1.5 h-3 w-2/5" />
      </div>
    </div>
  )
}

export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  )
}
