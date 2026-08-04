import type { NextApiRequest, NextApiResponse } from 'next'
import { Client } from '@notionhq/client'

/**
 * Proxy para arquivos hospedados no Notion (S3): os links assinados que a API
 * devolve expiram em ~1h — o que quebra <img>/og:image em páginas servidas
 * por ISR além dessa janela (o "stale" da revalidação serve HTML com o link
 * já vencido até o próximo request disparar o refresh).
 *
 * A URL pública aqui é estável (id da página/bloco do Notion). A cada miss de
 * cache ela resolve um link assinado fresco e retransmite os bytes com nosso
 * próprio Cache-Control — em vez de redirecionar (302), porque o otimizador
 * de imagem do Next espera bytes de imagem numa origem local, e nem todo
 * crawler de rede social segue redirect no og:image.
 */

const notion = new Client({ auth: process.env.NOTION_TOKEN })

const CACHE_TTL_MS = 30 * 60 * 1000 // 30min — os links do Notion valem ~1h
const cache = new Map<string, { url: string; expiresAt: number }>()

async function resolvePageCover(pageId: string): Promise<string | null> {
  const page = (await notion.pages.retrieve({ page_id: pageId })) as any
  const props = page?.properties ?? {}
  for (const name of ['Cover', 'Capa', 'Imagem', 'cover']) {
    const f = props[name]?.files?.[0]
    if (f) return f.file?.url ?? f.external?.url ?? null
  }
  return page?.cover?.file?.url ?? page?.cover?.external?.url ?? null
}

async function resolveBlockImage(blockId: string): Promise<string | null> {
  const block = (await notion.blocks.retrieve({ block_id: blockId })) as any
  return block?.image?.file?.url ?? block?.image?.external?.url ?? null
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const kindParam = req.query.kind
  const idParam = req.query.id
  const kind = typeof kindParam === 'string' ? kindParam : undefined
  const id = typeof idParam === 'string' ? idParam : undefined

  if ((kind !== 'page' && kind !== 'block') || !id || !process.env.NOTION_TOKEN) {
    res.status(404).end('Not found')
    return
  }

  const key = `${kind}:${id}`
  const cached = cache.get(key)

  try {
    let url = cached && cached.expiresAt > Date.now() ? cached.url : null
    if (!url) {
      url = kind === 'page' ? await resolvePageCover(id) : await resolveBlockImage(id)
      if (!url) {
        res.status(404).end('Not found')
        return
      }
      cache.set(key, { url, expiresAt: Date.now() + CACHE_TTL_MS })
    }

    const upstream = await fetch(url)
    if (!upstream.ok || !upstream.body) {
      res.status(502).end('Upstream error')
      return
    }

    const buf = Buffer.from(await upstream.arrayBuffer())
    res.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/octet-stream')
    res.setHeader('Content-Length', String(buf.length))
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400')
    res.status(200).end(buf)
  } catch (err) {
    console.error('notion-image proxy error:', err)
    res.status(502).end('Upstream error')
  }
}
