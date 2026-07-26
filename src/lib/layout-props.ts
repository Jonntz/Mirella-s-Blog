import { getCategories } from '@/lib/data'
import type { Category } from '@/lib/data/types'

export type LayoutProps = { categories: Category[] }

/** Dados compartilhados pelo chrome (navbar/rodapé). Usado no getStaticProps de cada página. */
export async function getLayoutProps(): Promise<LayoutProps> {
  const categories = await getCategories()
  return { categories }
}

/** Intervalo de revalidação ISR padrão (1h) — conteúdo do Notion não muda em tempo real. */
export const REVALIDATE_SECONDS = 3600
