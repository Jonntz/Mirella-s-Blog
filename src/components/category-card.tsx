import Link from 'next/link'
import type { Category } from '@/lib/data/types'

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/categoria/${category.slug}`}
      className="group relative flex flex-col gap-2.5 overflow-hidden rounded-lg border border-border bg-surface p-6 pt-[22px] text-ink transition-[transform,box-shadow,color] duration-[250ms] ease-apple hover:-translate-y-1 hover:text-primary hover:shadow-hover"
    >
      <span
        className="absolute inset-x-0 top-0 h-1 bg-accent-soft"
        aria-hidden
      />
      <h3 className="text-h4 font-semibold leading-snug">{category.name}</h3>
      <span className="text-small font-medium text-primary">
        {category.count} {category.count === 1 ? 'artigo' : 'artigos'}
      </span>
      <p className="text-small leading-normal text-ink-muted">
        {category.description}
      </p>
    </Link>
  )
}
