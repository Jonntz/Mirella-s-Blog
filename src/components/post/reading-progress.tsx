/** Barra de progresso de leitura fixa no topo (3px, Dourado sobre Areia Clara). */
export function ReadingProgress({ progress }: { progress: number }) {
  return (
    <div
      className="fixed inset-x-0 top-0 z-[110] h-[3px] bg-surface-alt"
      role="progressbar"
      aria-label="Progresso de leitura"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-accent transition-[width] duration-100 ease-linear"
        style={{ width: `${Math.round(progress * 100)}%` }}
      />
    </div>
  )
}
