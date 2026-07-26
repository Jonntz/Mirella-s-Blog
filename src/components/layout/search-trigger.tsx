import { Search } from 'lucide-react'
import { useSearch } from './search-context'

/** Botão de busca completo da navbar desktop (com atalho ⌘K). */
export function SearchTrigger() {
  const { open } = useSearch()
  return (
    <button
      type="button"
      onClick={open}
      className="flex h-9 items-center gap-2.5 rounded-full border border-border bg-surface px-3 text-small text-ink-muted transition-colors hover:border-accent hover:text-ink"
    >
      <Search className="h-[15px] w-[15px] text-accent" aria-hidden />
      <span>Buscar</span>
      <span className="rounded border border-border px-1.5 font-mono text-[11px] text-ink-muted">
        ⌘K
      </span>
    </button>
  )
}

/** Ícone de busca compacto (mobile / navbar minimal). */
export function SearchIconButton() {
  const { open } = useSearch()
  return (
    <button
      type="button"
      onClick={open}
      aria-label="Buscar"
      className="grid h-10 w-10 place-items-center rounded-full bg-transparent transition-colors hover:bg-surface-alt"
    >
      <Search className="h-[19px] w-[19px] text-primary" aria-hidden />
    </button>
  )
}
