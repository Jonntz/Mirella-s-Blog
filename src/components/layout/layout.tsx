import type { ReactNode } from 'react'
import type { Category } from '@/lib/data/types'
import { SearchProvider } from './search-context'
import { SearchModal } from './search-modal'
import { Navbar } from './navbar'
import { Footer } from './footer'

/**
 * Chrome do site: navbar sticky + conteúdo + rodapé + modal de busca.
 * Recebe `categories` (via getStaticProps de cada página) para popular menu/rodapé.
 */
export function Layout({
  categories,
  minimalNav = false,
  hideFooter = false,
  children,
}: {
  categories: Category[]
  minimalNav?: boolean
  hideFooter?: boolean
  children: ReactNode
}) {
  return (
    <SearchProvider>
      <Navbar categories={categories} minimal={minimalNav} />
      <main className="animate-fade pb-14">{children}</main>
      {!hideFooter && <Footer categories={categories} />}
      <SearchModal />
    </SearchProvider>
  )
}
