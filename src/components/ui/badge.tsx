import Link from 'next/link'
import { cn } from '@/lib/utils/cn'

const badgeBase =
  'inline-block rounded-full text-caption font-medium uppercase tracking-[0.02em]'

/**
 * Badge de categoria — pill com fundo Dourado Suave translúcido e texto Vinho.
 * Se `href` for passado, vira link.
 */
export function CategoryBadge({
  name,
  href,
  className,
}: {
  name: string
  href?: string
  className?: string
}) {
  const classes = cn(
    badgeBase,
    'bg-[var(--badge-tint)] px-3 py-1.5 text-primary',
    className
  )
  if (href) {
    return (
      <Link href={href} className={classes}>
        {name}
      </Link>
    )
  }
  return <span className={classes}>{name}</span>
}

/** Tag de artigo — outline Dourado, texto Café, fundo transparente. */
export function Tag({ label }: { label: string }) {
  return (
    <span
      className={cn(
        badgeBase,
        'border border-primary px-3 py-1.5 text-cafe'
      )}
    >
      {label}
    </span>
  )
}
