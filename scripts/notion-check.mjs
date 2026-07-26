// Diagnóstico de conexão com o Notion.
// Uso:  node --env-file=.env scripts/notion-check.mjs
//   (ou:  yarn notion:check)
//
// 1) Confirma se o NOTION_TOKEN é válido (mostra o nome da integração).
// 2) Lista TODOS os bancos que a integração enxerga — com o ID pronto p/ colar
//    no .env. (Só aparecem depois que você conecta a integração à página.)
// 3) Se NOTION_POSTS_DB_ID / NOTION_CATEGORIES_DB_ID já estiverem no .env,
//    valida o acesso e mostra as propriedades de cada base.

import { Client } from '@notionhq/client'

const token = process.env.NOTION_TOKEN
const POSTS = process.env.NOTION_POSTS_DB_ID
const CATEGORIES = process.env.NOTION_CATEGORIES_DB_ID

const dim = (s) => `\x1b[2m${s}\x1b[0m`
const ok = (s) => `\x1b[32m${s}\x1b[0m`
const warn = (s) => `\x1b[33m${s}\x1b[0m`
const err = (s) => `\x1b[31m${s}\x1b[0m`

// Formata 32 hex → uuid com hífens (o adapter aceita os dois; só p/ leitura).
const uuid = (id) =>
  /^[0-9a-f]{32}$/i.test(id)
    ? `${id.slice(0, 8)}-${id.slice(8, 12)}-${id.slice(12, 16)}-${id.slice(16, 20)}-${id.slice(20)}`
    : id

const titleOf = (db) =>
  (db.title ?? []).map((t) => t.plain_text).join('').trim() || dim('(sem título)')

if (!token) {
  console.log(err('✗ NOTION_TOKEN vazio no .env.'))
  console.log('  Pegue o token em https://www.notion.so/my-integrations e preencha o .env.')
  process.exit(1)
}

// Silencia só o aviso esperado de múltiplas data sources (tratado adiante).
const quiet = (level, message, extra) => {
  if (typeof extra?.message === 'string' && extra.message.includes('multiple data sources')) return
  console.warn(`@notionhq/client ${level}:`, message, extra)
}
const notion = new Client({ auth: token, logger: quiet })
// Fallback p/ bancos com múltiplas data sources (mesma estratégia do adapter).
const dsClient = new Client({ auth: token, notionVersion: '2025-09-03', logger: quiet })

async function main() {
  // 1) Token válido?
  try {
    const me = await notion.users.me({})
    const name = me.name || me.bot?.owner?.type || 'integração'
    console.log(ok('✓ Token OK') + ` — conectado como “${name}”.\n`)
  } catch (e) {
    console.log(err('✗ Token inválido ou sem permissão.'))
    console.log('  ' + (e?.body || e?.message || e))
    process.exit(1)
  }

  // 2) Quais bancos a integração enxerga?
  const found = await notion.search({
    filter: { value: 'database', property: 'object' },
    page_size: 100,
  })

  if (found.results.length === 0) {
    console.log(warn('⚠ Nenhum banco acessível pela integração ainda.'))
    console.log('  → Abra a página “Blog Mirella’s” no Notion, clique em “•••” (canto')
    console.log('    superior direito) → Conexões → adicione a sua integração.')
    console.log('    Isso libera os dois bancos inline (Categorias e Posts) de uma vez.\n')
  } else {
    console.log(`Bancos visíveis para a integração (${found.results.length}):\n`)
    for (const db of found.results) {
      console.log(`  • ${titleOf(db)}`)
      console.log(`    id: ${ok(uuid(db.id))}`)
      const props = Object.keys(db.properties ?? {})
      if (props.length) console.log(dim(`    props: ${props.join(', ')}`))
      console.log()
    }
    console.log(dim('  Copie o id do banco de categorias → NOTION_CATEGORIES_DB_ID'))
    console.log(dim('  e o id do banco de posts → NOTION_POSTS_DB_ID no .env.\n'))
  }

  // 3) Validação dos IDs já configurados.
  for (const [label, id, expected] of [
    ['NOTION_CATEGORIES_DB_ID', CATEGORIES, ['Name', 'Slug', 'Order']],
    ['NOTION_POSTS_DB_ID', POSTS, ['Title', 'Category', 'Excerpt']],
  ]) {
    if (!id) {
      console.log(dim(`· ${label} ainda não preenchido.`))
      continue
    }
    try {
      const db = await notion.databases.retrieve({ database_id: id })
      const props = Object.keys(db.properties ?? {})
      console.log(ok(`✓ ${label}`) + ` → “${titleOf(db)}” acessível (${props.length} propriedades).`)
      const missing = expected.filter(
        (p) => !props.some((k) => k.toLowerCase() === p.toLowerCase())
      )
      if (missing.length)
        console.log(warn(`  ⚠ faltam props sugeridas: ${missing.join(', ')}`))
    } catch (e) {
      const msg = (typeof e?.body === 'string' ? e.body : '') || e?.message || String(e)
      if (msg.includes('multiple_data_sources') || msg.includes('multiple data sources')) {
        // O app lida com isso (fallback p/ API 2025-09-03); validamos por data source.
        let body = {}
        try {
          body = typeof e.body === 'string' ? JSON.parse(e.body) : e.body
        } catch {}
        const dsIds = body?.additional_data?.child_data_source_ids ?? []
        let total = 0
        const props = new Set()
        for (const dsId of dsIds) {
          try {
            const ds = await dsClient.request({ path: `data_sources/${dsId}`, method: 'get' })
            Object.keys(ds.properties ?? {}).forEach((k) => props.add(k))
            const q = await dsClient.request({
              path: `data_sources/${dsId}/query`,
              method: 'post',
              body: { page_size: 100 },
            })
            total += q.results.length
          } catch {}
        }
        console.log(
          ok(`✓ ${label}`) +
            ` — banco com ${dsIds.length} fontes de dados; ${total} linha(s). O app trata isso.`
        )
        console.log(dim('  (opcional: exclua a fonte vazia no Notion para simplificar)'))
        const missing = expected.filter(
          (p) => ![...props].some((k) => k.toLowerCase() === p.toLowerCase())
        )
        if (missing.length) console.log(warn(`  ⚠ faltam props sugeridas: ${missing.join(', ')}`))
      } else {
        console.log(err(`✗ ${label}`) + ` (${id}) — sem acesso ou id errado.`)
        console.log('  ' + msg.slice(0, 200))
      }
    }
  }
}

main().catch((e) => {
  console.error(err('Erro inesperado:'), e?.message || e)
  process.exit(1)
})
