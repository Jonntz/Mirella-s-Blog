import type { Category, ContentBlock, Post, RichSpan, TocItem } from './types'
import { slugify } from '@/lib/utils/slug'
import { readingTimeFromBlocks } from '@/lib/utils/reading-time'

/* ==========================================================================
   Dados mock — portados/expandidos do protótipo do Claude Design.
   Substituídos pelo Notion assim que as env vars forem preenchidas (Fase 6).
   ========================================================================== */

const AUTHOR = 'Mirella Ferreira de Oliveira'

type RawCategory = { name: string; description: string }

// Ordem = índice (controlada no Notion pela propriedade `Order`).
const RAW_CATEGORIES: RawCategory[] = [
  {
    name: 'Finanças',
    description:
      'Caixa, margem, precificação e os controles mínimos para tomar decisão com número — sem transformar a gestão num departamento de planilhas.',
  },
  {
    name: 'Estratégia',
    description: 'Planejamento, posicionamento e a escolha do que não fazer.',
  },
  {
    name: 'Liderança',
    description: 'Delegação, feedback e a formação de quem lidera pela primeira vez.',
  },
  {
    name: 'Processos',
    description:
      'Mapeamento, padronização e rotinas que sobrevivem à ausência de alguém.',
  },
  {
    name: 'Pessoas & Cultura',
    description: 'Contratação, integração e o que sustenta cultura além do discurso.',
  },
  {
    name: 'Vendas',
    description: 'Estruturação comercial, funil e previsibilidade de receita.',
  },
  {
    name: 'Tecnologia',
    description: 'Ferramentas, automação e integração sem inflar o custo fixo.',
  },
]

type RawPost = {
  title: string
  cat: string
  excerpt: string
  date: string // ISO
  tags?: string[]
}

const RAW_POSTS: RawPost[] = [
  // — Estratégia (post em destaque = mais recente) —
  {
    title: 'O que muda na gestão quando você troca metas por sistemas',
    cat: 'Estratégia',
    excerpt:
      'Metas dizem onde chegar; sistemas definem o que acontece na terça-feira às 9h. A diferença explica por que dois times com o mesmo objetivo entregam resultados incomparáveis.',
    date: '2026-07-18',
  },
  {
    title: 'Fluxo de caixa: o painel de sete linhas que todo gestor deveria ter',
    cat: 'Finanças',
    excerpt:
      'Um demonstrativo simples o bastante para caber numa tela e completo o bastante para decidir contratações.',
    date: '2026-07-15',
  },
  {
    title: 'Automatizar antes de organizar é queimar dinheiro',
    cat: 'Tecnologia',
    excerpt:
      'Toda automação implantada sobre um processo confuso não elimina o problema: ela o acelera.',
    date: '2026-07-12',
    tags: ['Automação', 'Processos', 'Produtividade', 'Gestão de TI'],
  },
  {
    title: 'Reuniões de time: como cortar 40% do calendário sem perder alinhamento',
    cat: 'Processos',
    excerpt:
      'Três perguntas que definem se um encontro precisa existir — e o formato que substitui os que não precisam.',
    date: '2026-07-11',
  },
  {
    title: 'Delegar não é distribuir tarefas — é transferir critério',
    cat: 'Liderança',
    excerpt:
      'Quem delega execução continua sendo o gargalo. O que muda quando você delega a decisão.',
    date: '2026-07-08',
  },
  {
    title: 'Indicadores que enganam: quando o KPI vira teatro',
    cat: 'Estratégia',
    excerpt:
      'Métricas fáceis de subir e difíceis de interpretar dominam painéis executivos. Como reconhecê-las.',
    date: '2026-07-04',
  },
  {
    title: 'Contratar por competência ou por cultura? A resposta é sequencial',
    cat: 'Pessoas & Cultura',
    excerpt:
      'Uma ordem de avaliação que reduz erro de contratação sem alongar o processo.',
    date: '2026-07-01',
  },
  {
    title: 'Precificação em serviços: saindo da conta de padeiro',
    cat: 'Finanças',
    excerpt:
      'Custo, valor percebido e capacidade — os três eixos que definem preço em operações de serviço.',
    date: '2026-06-27',
  },
  {
    title: 'Mapeamento de processos com post-it: um método de dois dias',
    cat: 'Processos',
    excerpt: 'Antes de comprar ferramenta, desenhe o fluxo na parede com quem executa.',
    date: '2026-06-23',
  },
  {
    title: 'A conversa de feedback que ninguém quer ter (e como conduzi-la)',
    cat: 'Liderança',
    excerpt:
      'Um roteiro de quatro etapas para tratar desempenho sem transformar a conversa em julgamento.',
    date: '2026-06-19',
  },
  {
    title: 'Como estruturar o primeiro time comercial da empresa',
    cat: 'Vendas',
    excerpt:
      'Da venda feita pelo fundador ao primeiro processo replicável, sem queimar dois anos no meio.',
    date: '2026-06-16',
  },
  {
    title: 'Onboarding: os primeiros 30 dias definem os próximos 300',
    cat: 'Pessoas & Cultura',
    excerpt:
      'Um roteiro de integração que encurta o tempo até a primeira entrega de valor.',
    date: '2026-06-15',
  },
  {
    title: 'Rotina de fechamento mensal em empresas de até 50 pessoas',
    cat: 'Finanças',
    excerpt:
      'Um calendário de cinco dias úteis que fecha o mês sem virar noite na planilha.',
    date: '2026-06-12',
  },
  {
    title: 'O plano anual em uma página: o que entra e o que sai',
    cat: 'Estratégia',
    excerpt:
      'Se o planejamento não cabe numa folha, provavelmente ninguém vai executá-lo.',
    date: '2026-06-09',
  },
  {
    title: 'Planilha, ERP ou ferramenta nova? O critério antes do software',
    cat: 'Tecnologia',
    excerpt: 'A ferramenta certa depende do processo maduro — não o contrário.',
    date: '2026-06-05',
  },
  {
    title: 'Padronizar sem engessar: quando o checklist ajuda e quando atrapalha',
    cat: 'Processos',
    excerpt:
      'Padrão demais mata o julgamento; de menos, multiplica o retrabalho. Onde fica o meio.',
    date: '2026-06-02',
  },
  {
    title: 'Margem de contribuição: o número que muda quais clientes você quer',
    cat: 'Finanças',
    excerpt:
      'Faturamento alto engana; margem de contribuição revela quem realmente paga a conta.',
    date: '2026-05-30',
  },
  {
    title: 'Primeira vez liderando: o erro de continuar sendo o melhor executor',
    cat: 'Liderança',
    excerpt:
      'A promoção muda o trabalho, não só o cargo. O que soltar para conseguir liderar.',
    date: '2026-05-28',
  },
  {
    title: 'Funil de vendas: parar de olhar volume e começar a olhar passagem',
    cat: 'Vendas',
    excerpt:
      'Taxa de conversão entre etapas diz mais sobre a saúde do funil do que o topo cheio.',
    date: '2026-05-25',
  },
  {
    title: 'Posicionamento: escolher um público é recusar os outros',
    cat: 'Estratégia',
    excerpt:
      'Tentar servir todo mundo é a forma mais cara de não ser lembrado por ninguém.',
    date: '2026-05-22',
  },
  {
    title: 'Cultura não é o quadro na parede — é o que você tolera',
    cat: 'Pessoas & Cultura',
    excerpt:
      'O que a empresa aceita em silêncio ensina mais do que qualquer manifesto de valores.',
    date: '2026-05-20',
  },
  {
    title: 'Integrações que quebram no pior momento — e como se proteger',
    cat: 'Tecnologia',
    excerpt:
      'Toda automação falha um dia. O que separa um susto de um incêndio é ter dono e monitoramento.',
    date: '2026-05-18',
  },
  {
    title: 'Documentação que alguém realmente lê',
    cat: 'Processos',
    excerpt:
      'Processos morrem em PDFs de 40 páginas. Como escrever o que a equipe consulta.',
    date: '2026-05-16',
  },
  {
    title: 'Capital de giro: quanto caixa a operação precisa para não travar',
    cat: 'Finanças',
    excerpt:
      'Como dimensionar a folga de caixa antes que o crescimento vire aperto de liquidez.',
    date: '2026-05-14',
  },
  {
    title: 'Reuniões de 1:1 que valem a pausa na agenda',
    cat: 'Liderança',
    excerpt:
      'Um formato leve de acompanhamento que previne surpresas na avaliação anual.',
    date: '2026-05-10',
  },
  {
    title: 'Previsão de receita sem chute: o mínimo de disciplina no CRM',
    cat: 'Vendas',
    excerpt:
      'Três campos preenchidos com honestidade valem mais que dez relatórios automáticos.',
    date: '2026-05-08',
  },
  {
    title: 'Estratégia não é o plano, é o critério de decisão',
    cat: 'Estratégia',
    excerpt:
      'Bons planos morrem no primeiro imprevisto; bons critérios sobrevivem a ele.',
    date: '2026-05-06',
  },
  {
    title: 'Custo fixo x variável: a conta que decide se você pode crescer',
    cat: 'Finanças',
    excerpt:
      'Entender a estrutura de custos evita crescer faturamento e encolher lucro ao mesmo tempo.',
    date: '2026-04-28',
  },
]

/* --------------------------- construção de conteúdo ----------------------- */

const span = (text: string, ann: Partial<RichSpan> = {}): RichSpan => ({ text, ...ann })
const p = (...spans: RichSpan[]): ContentBlock => ({ type: 'paragraph', rich: spans })
const h = (level: 2 | 3, text: string): ContentBlock => ({
  type: 'heading',
  level,
  text,
  id: slugify(text),
})

// Conteúdo real do post em destaque de Tecnologia (portado do protótipo).
// O "lead" (excerpt) é renderizado pelo ArticleBody a partir da propriedade do post.
function automationContent(): ContentBlock[] {
  return [
    p(
      span(
        'Na maioria das empresas que atendo, o pedido chega já com a solução embutida: “preciso automatizar o financeiro”. Quando peço para desenhar o fluxo atual num papel, aparecem quatro versões diferentes do mesmo processo — uma por pessoa envolvida. Automatizar nesse ponto significa escolher, sem perceber, uma dessas quatro versões e torná-la obrigatória para todo mundo.'
      )
    ),
    h(2, 'O sintoma: todo mundo ocupado, nada pronto'),
    p(
      span(
        'O primeiro sinal não é tecnológico, é de calendário. Quando um time gasta mais tempo conferindo o que o sistema fez do que fazendo o trabalho em si, a ferramenta virou mais uma etapa — não menos. O retrabalho migra de lugar em vez de desaparecer, e o custo fica escondido dentro da folha, onde nenhum relatório o mostra.'
      )
    ),
    {
      type: 'quote',
      rich: [
        span(
          'Automação é multiplicador, não corretor. Ela devolve em escala exatamente a qualidade do processo que recebeu.',
          { italic: true }
        ),
      ],
    },
    h(2, 'Três critérios antes de automatizar'),
    p(
      span(
        'Antes de avaliar qualquer ferramenta, o processo precisa passar por três testes simples. Se falhar em um deles, a automação entra na fila — não no orçamento.'
      )
    ),
    h(3, 'O processo é estável?'),
    p(
      span(
        'Estável significa que duas pessoas diferentes, executando na mesma semana, produzem o mesmo resultado. Se o resultado depende de quem executou, o que existe é conhecimento tácito — e conhecimento tácito não se automatiza, se documenta primeiro.'
      )
    ),
    h(3, 'A frequência justifica?'),
    p(
      span(
        'Uma tarefa de dez minutos por mês raramente paga a manutenção de uma integração. Multiplique tempo por frequência antes de decidir: o inimigo do bom uso de automação é a tarefa rara e complexa, que parece a mais tentadora justamente por ser chata.'
      )
    ),
    {
      type: 'image',
      src: '',
      alt: 'Diagrama do fluxo antes e depois do mapeamento',
      caption:
        'O mesmo processo antes e depois do mapeamento: sete etapas viram quatro, e só então a automação entra.',
    },
    h(3, 'Existe dono?'),
    p(
      span(
        'Toda automação quebra em algum momento — muda um campo, expira uma credencial, entra um caso novo. Sem uma pessoa responsável nomeada, o time volta ao manual em silêncio e passa a manter dois processos em paralelo, o que é pior que não ter automatizado nada.'
      )
    ),
    h(2, 'Um roteiro de quatro semanas'),
    p(
      span(
        'Semana 1: mapear o fluxo real com quem executa, não com quem gerencia. Semana 2: cortar etapas que só existem por herança. Semana 3: rodar o processo enxuto manualmente e medir. Semana 4: automatizar apenas o trecho que se manteve idêntico nas duas semanas anteriores.'
      )
    ),
    h(2, 'O que medir depois'),
    p(
      span(
        'Escolha uma métrica de tempo (lead time da tarefa), uma de qualidade (taxa de correção) e uma de carga (horas do time no processo). Três números, revisados no fechamento mensal. Se depois de dois ciclos nenhum deles se moveu, a automação não resolveu um gargalo — apenas mudou o lugar dele.'
      )
    ),
  ]
}

// Conteúdo genérico, porém coerente, para os demais posts mock.
function genericContent(raw: RawPost): ContentBlock[] {
  const catLower = raw.cat.toLowerCase()
  return [
    p(
      span(
        `Na prática, ${catLower} raramente falha por falta de intenção — falha por falta de método. Este texto propõe um caminho curto para sair do diagnóstico e chegar à decisão, sem transformar o problema em projeto.`
      )
    ),
    h(2, 'O sintoma que passa despercebido'),
    p(
      span(
        'O primeiro sinal costuma ser de calendário, não de planilha. Quando o time gasta mais energia contornando um problema do que resolvendo-o, o custo migra de lugar em vez de desaparecer — e fica escondido onde nenhum relatório o mostra.'
      )
    ),
    h(2, 'Um enquadramento melhor'),
    p(
      span(
        'Antes de agir, vale separar o que é sintoma do que é causa. A pergunta útil não é “como fazemos isso mais rápido?”, e sim “isso precisa existir da forma como existe hoje?”. A segunda pergunta corta trabalho; a primeira só o acelera.'
      )
    ),
    h(3, 'Por onde começar'),
    p(
      span(
        'Comece pelo caso mais frequente, não pelo mais complexo. Frequência multiplica o ganho de qualquer melhoria; complexidade só multiplica o risco de parar no meio.'
      )
    ),
    {
      type: 'list',
      ordered: true,
      items: [
        [span('Mapeie o fluxo real com quem executa, não com quem gerencia.')],
        [span('Corte as etapas que só existem por herança.')],
        [span('Meça antes e depois — sem número, é opinião.')],
      ],
    },
    {
      type: 'quote',
      rich: [
        span(
          'Método é o que sobra quando a motivação acaba. É ele que sustenta o resultado na semana ruim.',
          { italic: true }
        ),
      ],
    },
    h(2, 'O que medir depois'),
    p(
      span(
        'Escolha uma métrica de tempo, uma de qualidade e uma de carga do time. Três números, revisados no fechamento mensal. Se depois de dois ciclos nenhum se moveu, o que você mudou foi o lugar do problema, não o tamanho dele.'
      )
    ),
  ]
}

function buildToc(blocks: ContentBlock[]): TocItem[] {
  return blocks
    .filter((b): b is Extract<ContentBlock, { type: 'heading' }> => b.type === 'heading')
    .map((b) => ({ id: b.id, label: b.text, level: b.level }))
}

function defaultTags(cat: string): string[] {
  return [cat, 'Gestão']
}

/* ------------------------------- montagem --------------------------------- */

function buildPosts(): Post[] {
  return RAW_POSTS.map((raw) => {
    const isAutomation = raw.title.startsWith('Automatizar antes de organizar')
    const content = isAutomation ? automationContent() : genericContent(raw)
    return {
      id: slugify(raw.title),
      slug: slugify(raw.title),
      title: raw.title,
      excerpt: raw.excerpt,
      category: { name: raw.cat, slug: slugify(raw.cat) },
      author: AUTHOR,
      date: raw.date,
      readingTime: readingTimeFromBlocks(content),
      cover: { src: null, alt: raw.title },
      content,
      toc: buildToc(content),
      tags: raw.tags ?? defaultTags(raw.cat),
    }
  }).sort((a, b) => b.date.localeCompare(a.date))
}

export const MOCK_POSTS: Post[] = buildPosts()

export const MOCK_CATEGORIES: Category[] = RAW_CATEGORIES.map((raw, i) => {
  const slug = slugify(raw.name)
  return {
    id: slug,
    name: raw.name,
    slug,
    description: raw.description,
    order: i + 1,
    count: MOCK_POSTS.filter((post) => post.category.slug === slug).length,
  }
})
