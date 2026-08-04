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
        description="Mirella Ferreira de Oliveira — formada em Gestão Empresarial pela Fatec Cotia, escreve sobre estratégia, processos, marketing, finanças, operações e liderança."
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
            <p>Gestão não acontece apenas nas grandes decisões.</p>
            <p>
              Ela está nos processos que precisam funcionar, nas informações que precisam fazer
              sentido, nos recursos que precisam ser bem utilizados e nas pequenas decisões que
              sustentam uma operação inteira.
            </p>
            <p>
              Sou formada em Gestão Empresarial pela Fatec Cotia e criei a Mirella&apos;s para
              explorar justamente esse lado mais prático da gestão.
            </p>
            <p>
              Aqui, escrevo sobre estratégia, processos, marketing, finanças, operações e
              liderança, conectando conceitos de gestão com situações que fazem parte do
              cotidiano das organizações.
            </p>
            <p>
              Minha formação também me proporcionou experiências práticas em projetos envolvendo
              planejamento estratégico, análise de mercado, desenvolvimento de negócios,
              marketing, operações, finanças e gestão de riscos.
            </p>
            <p>
              Mais do que falar sobre gestão, quero entender como ela funciona quando sai do
              papel e encontra a realidade.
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
