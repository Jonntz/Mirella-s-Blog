import { ChevronDown } from 'lucide-react'

export type SortValue = 'recentes' | 'antigos' | 'lidos'

export const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: 'recentes', label: 'Mais recentes' },
  { value: 'antigos', label: 'Mais antigos' },
  { value: 'lidos', label: 'Mais lidos' },
]

export function SortSelect({
  value,
  onChange,
}: {
  value: SortValue
  onChange: (value: SortValue) => void
}) {
  return (
    <label className="relative ml-auto inline-flex items-center">
      <span className="sr-only">Ordenar por</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortValue)}
        className="h-9 appearance-none rounded-sm border border-border bg-surface py-0 pl-3 pr-9 text-small text-ink transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 h-4 w-4 text-ink-muted"
        aria-hidden
      />
    </label>
  )
}
