import Link from 'next/link'
import type { GetStaticProps } from 'next'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Container } from '@/components/ui/container'
import { buttonClasses } from '@/components/ui/button'
import { AuthorAvatar } from '@/components/author-avatar'
import { LINKEDIN_URL } from '@/lib/site'

type Props = LayoutProps

export default function AboutPage({ categories }: Props) {
  return (
    <Layout categories={categories}>
      <Seo
        title="Sobre a autora"
        description="Mirella Ferreira de Oliveira — bacharel em Gestão Empresarial, escreve sobre o encontro entre marketing, finanças e as decisões que tocam a operação de um negócio."
      />
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-prose">
          <span className="font-mono text-caption uppercase tracking-[0.08em] text-accent">
            Sobre a autora
          </span>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <AuthorAvatar size={104} className="ring-1 ring-border" />
            <div>
              <h1 className="text-h1 font-bold text-ink text-pretty">
                Mirella Ferreira de Oliveira
              </h1>
              <p className="mt-1.5 text-small font-medium uppercase tracking-[0.02em] text-ink-muted">
                Gestão Empresarial · Marketing
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-5 text-body leading-relaxed text-ink">
            <p>
              Mirella Ferreira de Oliveira é bacharel em Gestão Empresarial e escreve sobre o
              que acontece quando a teoria da gestão encontra a rotina de quem, de fato, toca
              um negócio.
            </p>
            <p>
              Seu interesse mora no encontro entre <strong>marketing e gestão</strong>: como
              marca, preço e posicionamento conversam com caixa, processo e as decisões do dia
              a dia — aquelas que raramente aparecem no organograma, mas definem o resultado.
            </p>
            <p>
              Foi essa vontade de aproximar número e prática que deu origem a este espaço
              editorial: textos diretos, sem jargão, para quem administra uma operação de perto
              e precisa decidir com clareza.
            </p>
            <p>
              Por aqui você encontra conteúdo sobre Finanças, Estratégia, Liderança, Marketing e
              Operações — publicado com regularidade e pensado para virar decisão, não só
              leitura.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('primary', 'md')}
            >
              Conectar no LinkedIn
            </a>
            <Link href="/posts" className={buttonClasses('secondary', 'md')}>
              Ler os artigos
            </Link>
          </div>
        </div>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const layout = await getLayoutProps()
  return { props: { ...layout }, revalidate: REVALIDATE_SECONDS }
}
