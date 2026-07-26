import Link from 'next/link'
import { Fragment } from 'react'

export type Crumb = { label: string; href?: string; truncate?: boolean }

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Trilha de navegação">
      <ol className="flex flex-wrap items-center gap-2 text-small text-ink-muted">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <Fragment key={`${item.label}-${i}`}>
              <li
                className={
                  item.truncate
                    ? 'max-w-[30ch] overflow-hidden text-ellipsis whitespace-nowrap'
                    : undefined
                }
              >
                {item.href && !isLast ? (
                  <Link href={item.href} className="hover:text-accent">
                    {item.label}
                  </Link>
                ) : (
                  <span className={isLast ? 'text-ink' : undefined} aria-current={isLast ? 'page' : undefined}>
                    {item.label}
                  </span>
                )}
              </li>
              {!isLast && (
                <li aria-hidden className="text-accent-soft">
                  /
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
