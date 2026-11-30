import { understand } from '@/lib/nlu/server'
import { resolveKeys } from '@/lib/providers/server'
import { isSectionId } from '@/lib/sections'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    text?: unknown
    lang?: unknown
    section?: unknown
    name?: unknown
  } | null
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 1500) : ''
  if (!text) return Response.json({ error: 'text is required' }, { status: 400 })

  const result = await understand(
    text,
    {
      languageId: typeof body?.lang === 'string' ? body.lang : 'hi',
      section: isSectionId(body?.section) ? body.section : 'home',
      name: typeof body?.name === 'string' ? body.name.slice(0, 60) : undefined,
    },
    resolveKeys(request),
  )
  return Response.json(result)
}
