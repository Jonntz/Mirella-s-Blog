import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Menu } from 'lucide-react'
import type { Category } from '@/lib/data/types'
import { cn } from '@/lib/utils/cn'
import { CategoriesDropdown } from './categories-dropdown'
import { ThemeToggle } from './theme-toggle'
import { SearchTrigger, SearchIconButton } from './search-trigger'
import { MobileMenu } from './mobile-menu'

function NavLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group relative py-1.5 text-[15px] transition-colors',
        active ? 'text-primary' : 'text-ink hover:text-accent'
      )}
    >
      {children}
      <span
        className={cn(
          'absolute -bottom-0.5 left-0 h-px bg-accent transition-all duration-200 ease-apple',
          active ? 'w-full' : 'w-0 group-hover:w-full'
        )}
      />
    </Link>
  )
}

export function Navbar({
  categories,
  minimal = false,
}: {
  categories: Category[]
  minimal?: boolean
}) {
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const path = router.pathname
  const isPosts = path === '/posts'
  const isCats = path === '/categorias'
  const isCat = path.startsWith('/categoria/')

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-[100] h-16 border-b border-border bg-[var(--nav-bg)] backdrop-blur-[12px] transition-shadow duration-200 ease-apple lg:h-[72px]',
          scrolled && 'shadow-sm'
        )}
      >
        <div className="mx-auto flex h-full max-w-container items-center gap-5 px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="text-[21px] font-bold tracking-[-0.02em] text-primary"
          >
            Mirella&apos;s
          </Link>

          {minimal ? (
            <div className="ml-auto">
              <SearchIconButton />
            </div>
          ) : (
            <>
              {/* Desktop */}
              <nav className="mx-auto hidden items-center gap-7 lg:flex">
                <CategoriesDropdown categories={categories} active={isCat} />
                <NavLink href="/posts" active={isPosts}>
                  Todas as Postagens
                </NavLink>
                <NavLink href="/categorias" active={isCats}>
                  Todas as Categorias
                </NavLink>
              </nav>
              <div className="ml-auto hidden items-center gap-3 lg:flex">
                <SearchTrigger />
                <ThemeToggle />
              </div>

              {/* Mobile */}
              <div className="ml-auto flex items-center gap-1 lg:hidden">
                <ThemeToggle className="h-10 w-10 border-0 hover:bg-surface-alt" />
                <SearchIconButton />
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Abrir menu"
                  aria-expanded={menuOpen}
                  className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-surface-alt"
                >
                  <Menu className="h-5 w-5 text-ink" aria-hidden />
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Fora do header: backdrop-blur no ancestor cria containing block p/ position:fixed
          e quebrava o inset-0 do drawer (ficava preso à altura da navbar). */}
      {!minimal && (
        <MobileMenu
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          categories={categories}
        />
      )}
    </>
  )
}
