import type { ContentBlock, RichSpan } from '@/lib/data/types'

const WORDS_PER_MINUTE = 200 // ~200 palavras/min em português (design-system §12)

function countSpans(spans: RichSpan[]): number {
  return spans.reduce((n, s) => n + s.text.trim().split(/\s+/).filter(Boolean).length, 0)
}

/** Estima o tempo de leitura (minutos, mínimo 1) a partir dos blocos de conteúdo. */
export function readingTimeFromBlocks(blocks: ContentBlock[]): number {
  let words = 0
  for (const b of blocks) {
    switch (b.type) {
      case 'paragraph':
      case 'quote':
        words += countSpans(b.rich)
        break
      case 'heading':
        words += b.text.trim().split(/\s+/).filter(Boolean).length
        break
      case 'list':
        words += b.items.reduce((n, item) => n + countSpans(item), 0)
        break
      case 'code':
        words += b.code.trim().split(/\s+/).filter(Boolean).length
        break
    }
  }
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
