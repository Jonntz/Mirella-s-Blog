// Popula o Notion com categorias e posts de exemplo.
// Uso:  node --env-file=.env scripts/seed-notion.mjs   (ou: yarn notion:seed)
//
// - Adapta-se ao schema real (nomes/tipos das propriedades).
// - Lida com bancos divididos em várias "data sources" (cria na fonte certa).
// - Reaproveita categorias já existentes (por slug) e as linhas vazias.
// - Idempotente: não duplica categorias/posts com o mesmo slug.

import { Client } from '@notionhq/client'

const token = process.env.NOTION_TOKEN
const CAT_DB = process.env.NOTION_CATEGORIES_DB_ID
const POSTS_DB = process.env.NOTION_POSTS_DB_ID
const AUTHOR = 'Mirella Ferreira de Oliveira'

if (!token || !CAT_DB || !POSTS_DB) {
  console.error('Faltam variáveis no .env (NOTION_TOKEN / NOTION_CATEGORIES_DB_ID / NOTION_POSTS_DB_ID).')
  process.exit(1)
}

const quiet = (level, message, extra) => {
  if (typeof extra?.message === 'string' && extra.message.includes('multiple data sources')) return
  console.warn(`@notionhq/client ${level}:`, message, extra)
}
const notion = new Client({ auth: token, logger: quiet })
const notionDS = new Client({ auth: token, notionVersion: '2025-09-03', logger: quiet })

// ---- helpers ---------------------------------------------------------------
const rt = (s) => [{ type: 'text', text: { content: s } }]
const para = (s) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: rt(s) } })
const h2 = (s) => ({ object: 'block', type: 'heading_2', heading_2: { rich_text: rt(s) } })
const quote = (s) => ({ object: 'block', type: 'quote', quote: { rich_text: rt(s) } })
const bullets = (arr) =>
  arr.map((s) => ({ object: 'block', type: 'bulleted_list_item', bulleted_list_item: { rich_text: rt(s) } }))

const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const cover = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`

function childDataSourceIds(e) {
  try {
    const body = typeof e?.body === 'string' ? JSON.parse(e.body) : e?.body
    const ids = body?.additional_data?.child_data_source_ids
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

/** Descobre onde/como criar páginas num banco (data source certa se for multi-source). */
async function resolveTarget(dbId) {
  try {
    const db = await notion.databases.retrieve({ database_id: dbId })
    return { schema: db.properties, client: notion, parent: { database_id: dbId }, id: dbId }
  } catch (e) {
    const ids = childDataSourceIds(e)
    if (!ids.length) throw e
    let best = null
    for (const dsId of ids) {
      const ds = await notionDS.request({ path: `data_sources/${dsId}`, method: 'get' })
      const score = Object.keys(ds.properties ?? {}).length
      if (!best || score > best.score) best = { id: dsId, schema: ds.properties, score }
    }
    return {
      schema: best.schema,
      client: notionDS,
      parent: { type: 'data_source_id', data_source_id: best.id },
      id: best.id,
    }
  }
}

async function queryTarget(t) {
  const all = []
  let cursor
  do {
    let res
    if (t.parent.database_id) {
      res = await notion.databases.query({ database_id: t.id, start_cursor: cursor, page_size: 100 })
    } else {
      const body = { page_size: 100 }
      if (cursor) body.start_cursor = cursor
      res = await notionDS.request({ path: `data_sources/${t.id}/query`, method: 'post', body })
    }
    all.push(...res.results)
    cursor = res.has_more ? res.next_cursor ?? undefined : undefined
  } while (cursor)
  return all
}

const titleKey = (schema) => Object.keys(schema).find((k) => schema[k].type === 'title')
const plainTitle = (row, schema) => {
  const k = titleKey(schema)
  return (row.properties?.[k]?.title ?? []).map((x) => x.plain_text).join('').trim()
}
const readText = (row, name) => {
  const p = row.properties?.[name]
  return (p?.rich_text ?? []).map((x) => x.plain_text).join('')
}

/** Monta o objeto `properties` de acordo com os tipos reais do schema. */
function buildProps(schema, spec) {
  const keyOf = (name) =>
    Object.keys(schema).find((k) => k.toLowerCase() === name.toLowerCase())
  const out = {}
  for (const [name, value] of Object.entries(spec)) {
    if (value === undefined || value === null) continue
    const key = keyOf(name)
    if (!key) continue
    const type = schema[key].type
    switch (type) {
      case 'title': out[key] = { title: rt(String(value)) }; break
      case 'rich_text': out[key] = { rich_text: rt(String(value)) }; break
      case 'number': out[key] = { number: Number(value) }; break
      case 'checkbox': out[key] = { checkbox: Boolean(value) }; break
      case 'date': out[key] = { date: { start: String(value) } }; break
      case 'url': out[key] = { url: String(value) }; break
      case 'multi_select': out[key] = { multi_select: value.map((n) => ({ name: n })) }; break
      case 'relation': out[key] = { relation: value.filter(Boolean).map((id) => ({ id })) }; break
      case 'files':
        out[key] = { files: [{ type: 'external', name: 'cover.jpg', external: { url: String(value) } }] }
        break
      default: break // people, etc. — deixa o padrão do adapter cuidar
    }
  }
  return out
}

// ---- conteúdo --------------------------------------------------------------
const CATEGORIES = [
  { name: 'Finanças', order: 1, description: 'Caixa, margem, precificação e os controles mínimos para decidir com número — sem virar um departamento de planilhas.' },
  { name: 'Estratégia', order: 2, description: 'Posicionamento, prioridades e as escolhas que definem para onde a empresa vai no próximo ano.' },
  { name: 'Liderança', order: 3, description: 'Times, delegação e as conversas difíceis que destravam resultado sem desgastar gente.' },
  { name: 'Marketing', order: 4, description: 'Marca, aquisição e a ponte entre o valor que você entrega e o preço que cobra.' },
  { name: 'Operações', order: 5, description: 'Processos, rotina e a execução que sustenta o crescimento quando ele chega.' },
].map((c) => ({ ...c, slug: slugify(c.name) }))

const POSTS = [
  {
    categorySlug: 'financas',
    title: 'Fluxo de caixa: o painel de sete linhas que todo gestor deveria ter',
    excerpt: 'Você não precisa de um ERP para enxergar o dinheiro. Precisa de sete linhas atualizadas toda semana — e da disciplina de olhar para elas.',
    tags: ['Fluxo de caixa', 'Controladoria'],
    date: '2026-07-10',
    cover: cover('photo-1454165804606-c3d57bc86b40'),
    children: [
      para('Quase todo gestor que trava no caixa tem o mesmo problema: informação demais e visão de menos. Relatórios lindos, e nenhuma leitura simples de "sobra ou falta dinheiro nas próximas semanas".'),
      h2('As sete linhas'),
      para('Um painel de fluxo de caixa útil cabe em sete linhas, atualizadas semanalmente:'),
      ...bullets([
        'Saldo inicial da semana',
        'Entradas previstas (vendas, recebíveis)',
        'Entradas realizadas',
        'Saídas fixas (folha, aluguel, impostos)',
        'Saídas variáveis (fornecedores, marketing)',
        'Saldo final projetado',
        'Alerta: semanas com saldo abaixo do mínimo',
      ]),
      h2('A rotina que faz funcionar'),
      para('O painel não é o que salva o caixa — é a rotina de olhar para ele. Toda segunda, 15 minutos, comparando o previsto da semana anterior com o realizado. É esse hábito que transforma número em decisão.'),
      quote('Caixa não é sobre ter muito dinheiro. É sobre nunca ser surpreendido pela falta dele.'),
    ],
  },
  {
    categorySlug: 'estrategia',
    title: 'O que muda na gestão quando você troca metas por sistemas',
    excerpt: 'Metas dizem onde você quer chegar. Sistemas definem o que você faz toda segunda-feira. Adivinha qual dos dois realmente move o ponteiro.',
    tags: ['Estratégia', 'Produtividade'],
    date: '2026-07-18',
    cover: cover('photo-1519389950473-47ba0277781c'),
    children: [
      para('Metas têm um charme perigoso: elas parecem ação, mas são só desejo com prazo. "Crescer 30%" não diz o que fazer na segunda de manhã.'),
      h2('Meta x sistema'),
      para('Um sistema é o conjunto de ações repetíveis que, se você executar, produz o resultado como consequência. A meta é o placar; o sistema é o treino.'),
      para('Quem foca no sistema pergunta "qual é o próximo passo que se repete toda semana?" — e não "quanto falta para a meta?".'),
      h2('Como trocar uma pela outra'),
      ...bullets([
        'Transforme cada meta numa ação semanal recorrente',
        'Defina quem executa e quando',
        'Meça a execução, não só o resultado',
      ]),
      quote('Você não sobe ao nível das suas metas; você cai ao nível dos seus sistemas.'),
    ],
  },
  {
    categorySlug: 'lideranca',
    title: 'Delegar não é largar: o mapa de quem decide o quê',
    excerpt: 'A maior parte dos gargalos de um time pequeno não é falta de gente — é falta de clareza sobre quem pode decidir sem pedir licença.',
    tags: ['Liderança', 'Delegação'],
    date: '2026-07-05',
    cover: cover('photo-1552664730-d307ca884978'),
    children: [
      para('Em time pequeno, o gargalo raramente é falta de gente. É que todas as decisões, grandes e pequenas, passam pela mesma pessoa — normalmente quem fundou o negócio.'),
      h2('O mapa de decisão'),
      para('Delegar bem começa por separar decisões em três caixas: as que a pessoa decide sozinha, as que decide e avisa, e as que precisa consultar antes.'),
      ...bullets([
        'Decide sozinha: rotina e baixo impacto',
        'Decide e avisa: impacto médio, reversível',
        'Consulta antes: alto impacto ou irreversível',
      ]),
      h2('Delegar não é largar'),
      para('Delegar sem clareza vira abandono; delegar com microgestão vira teatro. O mapa de decisão dá autonomia com trilho — a pessoa sabe até onde pode ir.'),
      quote('Se toda decisão precisa de você, você não tem um time. Tem assistentes.'),
    ],
  },
  {
    categorySlug: 'marketing',
    title: 'Preço é mensagem: o que a sua tabela comunica antes da venda',
    excerpt: 'Antes de qualquer anúncio, seu preço já contou uma história sobre o seu produto. A pergunta é se foi a história que você quis contar.',
    tags: ['Marketing', 'Precificação'],
    date: '2026-07-14',
    cover: cover('photo-1460925895917-afdab827c52f'),
    children: [
      para('Muito antes do anúncio, do site ou do vendedor, seu preço já falou. Ele posiciona o produto na cabeça do cliente — de barato-e-arriscado a caro-e-confiável — em segundos.'),
      h2('O que o preço comunica'),
      para('Preço baixo demais levanta suspeita; preço alto sem justificativa afasta. O número precisa estar coerente com a promessa da marca.'),
      h2('Ancoragem e coerência'),
      para('Ofereça uma referência (um plano mais caro, um "de/por") para o cliente ter com o que comparar. E garanta que tudo — embalagem, atendimento, texto — sustente o preço que você pede.'),
      ...bullets([
        'Tenha uma âncora de comparação',
        'Justifique o valor antes de mostrar o preço',
        'Alinhe preço, marca e experiência',
      ]),
      quote('O cliente não acha caro. Ele acha que não vale. São coisas diferentes.'),
    ],
  },
  {
    categorySlug: 'operacoes',
    title: 'Automatizar antes de organizar é queimar dinheiro',
    excerpt: 'Automatizar um processo bagunçado só faz a bagunça acontecer mais rápido. Organize o fluxo no papel antes de comprar qualquer ferramenta.',
    tags: ['Operações', 'Processos'],
    date: '2026-07-01',
    cover: cover('photo-1497215728101-856f4ea42174'),
    children: [
      para('A tentação é comprar a ferramenta primeiro. Um sistema novo promete resolver a bagunça — mas software não organiza processo; ele acelera o que já existe.'),
      h2('Organize no papel primeiro'),
      para('Antes de automatizar, desenhe o fluxo atual: quem faz o quê, em que ordem, com qual entrada e saída. Quase sempre você descobre passos que só existem por costume.'),
      ...bullets([
        'Mapeie o processo como ele é hoje',
        'Corte passos que não agregam',
        'Padronize o fluxo enxuto',
        'Só então escolha a ferramenta',
      ]),
      h2('Automatizar o certo'),
      para('Automação boa é a que remove trabalho repetitivo de um processo que já faz sentido. Automatizar o errado só produz erro em escala.'),
      quote('Automatizar um processo ruim é pagar para errar mais rápido.'),
    ],
  },
]

// ---- execução --------------------------------------------------------------
async function main() {
  console.log('Resolvendo bancos…')
  const catT = await resolveTarget(CAT_DB)
  const postT = await resolveTarget(POSTS_DB)

  // Categorias existentes (para reaproveitar por slug e usar linhas vazias).
  const catRows = await queryTarget(catT)
  const bySlug = new Map()
  const emptyRows = []
  for (const row of catRows) {
    const name = plainTitle(row, catT.schema)
    if (!name) {
      emptyRows.push(row)
      continue
    }
    const slug = readText(row, 'Slug') || slugify(name)
    bySlug.set(slug, row.id)
  }

  console.log('\nCategorias:')
  const catId = {}
  for (const c of CATEGORIES) {
    const props = buildProps(catT.schema, {
      Nome: c.name,
      Name: c.name, // caso o título se chame "Name"
      Slug: c.slug,
      Description: c.description,
      Order: c.order,
      Published: true,
    })
    if (bySlug.has(c.slug)) {
      const id = bySlug.get(c.slug)
      await catT.client.pages.update({ page_id: id, properties: props })
      catId[c.slug] = id
      console.log(`  ~ atualizada: ${c.name}`)
    } else if (emptyRows.length) {
      const row = emptyRows.pop()
      await catT.client.pages.update({ page_id: row.id, properties: props })
      catId[c.slug] = row.id
      console.log(`  ~ preenchida (linha vazia): ${c.name}`)
    } else {
      const page = await catT.client.pages.create({ parent: catT.parent, properties: props })
      catId[c.slug] = page.id
      console.log(`  + criada: ${c.name}`)
    }
  }

  // Posts existentes (evita duplicar por slug).
  const postRows = await queryTarget(postT)
  const existingPostSlugs = new Set(
    postRows.map((r) => readText(r, 'Slug') || slugify(plainTitle(r, postT.schema)))
  )

  console.log('\nPosts:')
  for (const p of POSTS) {
    const slug = slugify(p.title)
    if (existingPostSlugs.has(slug)) {
      console.log(`  = já existe, pulando: ${p.title}`)
      continue
    }
    const props = buildProps(postT.schema, {
      Title: p.title,
      Name: p.title,
      Slug: slug,
      Excerpt: p.excerpt,
      Category: [catId[p.categorySlug]],
      Date: p.date,
      Author: AUTHOR,
      Tags: p.tags,
      Cover: p.cover,
      Published: true,
    })
    await postT.client.pages.create({
      parent: postT.parent,
      cover: { type: 'external', external: { url: p.cover } },
      properties: props,
      children: p.children,
    })
    console.log(`  + criado: ${p.title}  → [${p.categorySlug}]`)
  }

  console.log('\n✓ Concluído. Rode `yarn dev` para ver o blog populado.')
}

main().catch((e) => {
  console.error('\nErro:', (typeof e?.body === 'string' ? e.body : '') || e?.message || e)
  process.exit(1)
})
