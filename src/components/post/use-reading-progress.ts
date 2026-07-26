import { useEffect, useState, type RefObject } from 'react'

const NAV_OFFSET = 140 // altura da navbar + folga para marcar a seção ativa

/**
 * Progresso de leitura (0–1) dentro do elemento do artigo + id do heading ativo.
 * Acompanha só o conteúdo do artigo, não a página toda (design-system §7.8).
 */
export function useReadingProgress(
  targetRef: RefObject<HTMLElement>,
  headingIds: string[]
) {
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState(headingIds[0] ?? '')

  useEffect(() => {
    const onScroll = () => {
      const el = targetRef.current
      if (!el) return
      const top = el.offsetTop
      const end = top + el.offsetHeight - window.innerHeight
      const y = window.scrollY
      const p = end > top ? (y - top) / (end - top) : 0
      setProgress(Math.min(1, Math.max(0, p)))

      let current = headingIds[0] ?? ''
      for (const id of headingIds) {
        const h = document.getElementById(id)
        if (h && h.getBoundingClientRect().top - NAV_OFFSET <= 0) current = id
      }
      setActiveId(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetRef, headingIds.join(',')])

  return { progress, activeId }
}
