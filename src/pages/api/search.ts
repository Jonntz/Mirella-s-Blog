import type { NextApiRequest, NextApiResponse } from 'next'
import { searchPosts } from '@/lib/data'
import type { SearchGroup } from '@/lib/data/types'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ groups: SearchGroup[] }>
) {
  const q = typeof req.query.q === 'string' ? req.query.q : ''
  const groups = await searchPosts(q)
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300')
  res.status(200).json({ groups })
}
