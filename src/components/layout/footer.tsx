import Link from 'next/link'
import type { Category } from '@/lib/data/types'
import { LINKEDIN_URL } from '@/lib/site'

const label = 'text-caption font-medium uppercase tracking-[0.02em] text-footer-label'
const link = 'text-[15px] text-white transition-colors hover:text-footer-muted'

export function Footer({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-24 bg-footer text-white">
      <div className="mx-auto grid max-w-container grid-cols-1 gap-10 px-5 pb-7 pt-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-12">
        <div className="flex flex-col gap-3">
          <span className="text-[21px] font-bold tracking-[-0.02em]">Mirella&apos;s</span>
          <p className="max-w-[34ch] text-[15px] leading-relaxed text-footer-muted">
            Conteúdo editorial sobre gestão empresarial para quem toca a operação de
            perto.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className={label}>Categorias</span>
          {categories.slice(0, 5).map((c) => (
            <Link key={c.slug} href={`/categoria/${c.slug}`} className={link}>
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <span className={label}>Navegar</span>
          <Link href="/posts" className={link}>
            Todas as postagens
          </Link>
          <Link href="/categorias" className={link}>
            Todas as categorias
          </Link>
          <Link href="/sobre" className={link}>
            Sobre a autora
          </Link>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={link}>
            Contato
          </a>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className={label}>Redes</span>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={link}>
            LinkedIn
          </a>
        </div>
      </div>

      <div className="mx-auto flex max-w-container flex-wrap justify-between gap-3 border-t border-[rgba(233,232,231,0.2)] px-5 pb-10 pt-5 text-small text-footer-muted sm:px-8 lg:px-12">
        <span>© 2026 Mirella&apos;s. Todos os direitos reservados.</span>
        <span>Feito com Next.js e Notion</span>
      </div>
    </footer>
  )
}
