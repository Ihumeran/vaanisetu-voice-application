import { languageById } from '@/lib/languages'
import { resolveKeys, synthesize } from '@/lib/providers/server'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    text?: unknown
    lang?: unknown
    voice?: unknown
    pace?: unknown
  } | null
  const text = typeof body?.text === 'string' ? body.text.trim() : ''
  if (!text) return Response.json({ error: 'text is required' }, { status: 400 })

  // `voice` lets a caller force English, e.g. for the English-learning section.
  const voice =
    body?.voice === 'en-IN' ? 'en-IN' : languageById(typeof body?.lang === 'string' ? body.lang : 'hi').voice
  const pace = typeof body?.pace === 'number' ? Math.min(1.5, Math.max(0.6, body.pace)) : 1

  return Response.json(await synthesize(text, voice, resolveKeys(request), pace))
}
