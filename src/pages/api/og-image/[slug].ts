import type { NextApiRequest, NextApiResponse } from 'next'
import sharp from 'sharp'
import { getPostCoverBySlug } from '@/lib/data'
import { OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from '@/lib/site'

/**
 * Imagem de compartilhamento (og:image/twitter:image) de um post: sempre
 * 768×512, redimensionada com `fit: contain` — nunca corta a capa, faz
 * letterbox com a cor de fundo do site quando a proporção original não é 3:2.
 *
 * Usa `getPostCoverBySlug` (não `getPostBySlug`): busca só a capa, sem body
 * do post nem o banco inteiro — crawlers do WhatsApp/LinkedIn têm timeout
 * curto, e o caminho "completo" chegou a levar 5s+ em produção.
 *
 * Busca a capa pelo próprio host da request (não por NEXT_PUBLIC_SITE_URL):
 * funciona tanto para a capa "crua" (Unsplash) quanto para a que passa pelo
 * proxy /api/notion-image, sem depender de env var configurada.
 */

// Mesma cor de --page (globals.css) — fundo do letterbox quando a capa não é 3:2.
const BACKGROUND = { r: 244, g: 241, b: 234, alpha: 1 }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const slugParam = req.query.slug
  const slug = typeof slugParam === 'string' ? slugParam : undefined
  if (!slug) {
    res.status(400).end('Bad request')
    return
  }

  try {
    const src = await getPostCoverBySlug(slug)
    if (!src) {
      res.status(404).end('Not found')
      return
    }

    const proto = (req.headers['x-forwarded-proto'] as string) || 'http'
    const absoluteSrc = src.startsWith('http') ? src : `${proto}://${req.headers.host}${src}`

    const upstream = await fetch(absoluteSrc)
    if (!upstream.ok) {
      res.status(502).end('Upstream error')
      return
    }
    const input = Buffer.from(await upstream.arrayBuffer())

    const output = await sharp(input)
      .resize(OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT, { fit: 'contain', background: BACKGROUND })
      .jpeg({ quality: 82 })
      .toBuffer()

    res.setHeader('Content-Type', 'image/jpeg')
    res.setHeader('Content-Length', String(output.length))
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400')
    res.status(200).end(output)
  } catch (err) {
    console.error('og-image proxy error:', err)
    res.status(502).end('Upstream error')
  }
}
