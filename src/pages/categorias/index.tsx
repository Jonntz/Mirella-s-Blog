import type { GetStaticProps } from 'next'
import { getLayoutProps, REVALIDATE_SECONDS, type LayoutProps } from '@/lib/layout-props'
import { Layout } from '@/components/layout/layout'
import { Seo } from '@/components/seo'
import { Container } from '@/components/ui/container'
import { CategoryCard } from '@/components/category-card'

type Props = LayoutProps

export default function CategoriesPage({ categories }: Props) {
  return (
    <Layout categories={categories}>
      <Seo
        title="Categorias"
        description="Todas as categorias de conteúdo do Mirella's sobre gestão empresarial."
      />
      <Container className="py-16 sm:py-20 lg:py-24">
        <h1 className="mb-3 text-h1 font-bold text-ink">Categorias</h1>
        <p className="mb-11 text-lead italic text-ink-muted">
          {categories.length} frentes de conteúdo — comece pela que dói mais hoje.
        </p>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8 xl:grid-cols-4">
          {categories.map((c) => (
            <CategoryCard key={c.slug} category={c} />
          ))}
        </div>
      </Container>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const layout = await getLayoutProps()
  return { props: { ...layout }, revalidate: REVALIDATE_SECONDS }
}
