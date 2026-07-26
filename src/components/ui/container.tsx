import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

/** Container centralizado (máx. 1280px) com o padding lateral responsivo do design. */
export function Container({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('mx-auto w-full max-w-container px-5 sm:px-8 lg:px-12', className)}>
      {children}
    </div>
  )
}
