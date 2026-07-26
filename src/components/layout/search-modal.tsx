import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Search } from 'lucide-react'
import type { SearchGroup } from '@/lib/data/types'
import { useSearch } from './search-context'

export function SearchModal() {
  const { isOpen, close } = useSearch()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [groups, setGroups] = useState<SearchGroup[]>([])
  const [loading, setLoading] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset e foco ao abrir; trava o scroll do body.
  useEffect(() => {
    if (!isOpen) return
    setQuery('')
    setActive(0)
    inputRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  // Busca (debounce 150ms) — estado vazio já retorna recentes via API.
  useEffect(() => {
    if (!isOpen) return
    const ctrl = new AbortController()
    setLoading(true)
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: ctrl.signal,
        })
        const data = (await res.json()) as { groups: SearchGroup[] }
        setGroups(data.groups ?? [])
        setActive(0)
      } catch {
        if (!ctrl.signal.aborted) setGroups([])
      } finally {
        if (!ctrl.signal.aborted) setLoading(false)
      }
    }, 150)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [query, isOpen])

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups])

  if (!isOpen) return null

  const go = (slug: string) => {
    close()
    router.push(`/post/${slug}`)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(flat.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      const item = flat[active]
      if (item) go(item.slug)
    }
  }

  let idx = -1

  return (
    <div
      className="fixed inset-0 z-[130] flex items-start justify-center bg-[rgba(36,22,16,0.4)] px-5 pt-[12vh] backdrop-blur-[2px]"
      onClick={close}
    >
      <div
        className="w-full max-w-[560px] animate-pop overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Buscar"
      >
        <div className="flex items-center gap-3 border-b border-border px-[18px] py-4">
          <Search className="h-[18px] w-[18px] text-accent" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Buscar artigos, categorias…"
            className="flex-1 border-0 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-muted"
            aria-label="Termo de busca"
          />
          <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
            esc
          </span>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2.5">
          {loading && groups.length === 0 ? (
            <div className="p-6 text-center text-small text-ink-muted">Buscando…</div>
          ) : flat.length === 0 ? (
            <div className="p-6 text-center text-small text-ink-muted">
              Nenhum resultado para “{query}”.
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.category} className="mb-2">
                <span className="block px-2.5 pb-1.5 pt-2 text-caption font-medium uppercase tracking-[0.02em] text-ink-muted">
                  {g.category}
                </span>
                {g.items.map((p) => {
                  idx += 1
                  const isActive = idx === active
                  return (
                    <Link
                      key={p.slug}
                      href={`/post/${p.slug}`}
                      onClick={() => close()}
                      className={`flex items-center gap-3 rounded-md p-2.5 text-ink ${
                        isActive ? 'bg-surface-alt' : 'hover:bg-surface-alt'
                      }`}
                    >
                      <span className="ph h-[38px] w-14 flex-none rounded-sm" />
                      <span className="flex flex-col gap-0.5">
                        <span className="text-[15px] font-medium leading-snug">
                          {p.title}
                        </span>
                        <span className="text-[13px] text-ink-muted">
                          {p.readingTime} min
                        </span>
                      </span>
                    </Link>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex gap-[18px] border-t border-border px-[18px] py-2.5 text-[13px] text-ink-muted">
          <span>↑↓ navegar</span>
          <span>↵ abrir</span>
          <span>esc fechar</span>
        </div>
      </div>
    </div>
  )
}
