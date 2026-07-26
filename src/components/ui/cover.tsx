import Image from 'next/image'
import { cn } from '@/lib/utils/cn'
import type { Cover as CoverType } from '@/lib/data/types'

/**
 * Área de capa: renderiza a imagem real (next/image) quando há `src`, ou o
 * placeholder xadrez quente do design (classe `.ph`) com um rótulo mono.
 */
export function Cover({
  cover,
  label = 'capa 16:9',
  className,
  imgClassName,
  sizes,
  priority,
}: {
  cover: CoverType
  label?: string
  className?: string
  imgClassName?: string
  sizes?: string
  priority?: boolean
}) {
  if (cover.src) {
    return (
      <span className={cn('relative block overflow-hidden', className)}>
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          sizes={sizes ?? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
          priority={priority}
          className={cn('object-cover', imgClassName)}
        />
      </span>
    )
  }
  return (
    <span className={cn('ph grid place-items-center', className, imgClassName)}>
      <span className="rounded-full bg-[var(--chip-bg)] px-3 py-1.5 font-mono text-[11px] tracking-[0.06em] text-ink-muted">
        {label}
      </span>
    </span>
  )
}
