import { languageIdFromCode } from '@/lib/languages'
import { resolveKeys, transcribe } from '@/lib/providers/server'

const MAX_BYTES = 12 * 1024 * 1024

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null)
  const audio = form?.get('audio')
  if (!(audio instanceof File) || audio.size === 0) {
    return Response.json({ error: 'audio file is required' }, { status: 400 })
  }
  if (audio.size > MAX_BYTES) return Response.json({ error: 'audio is too long' }, { status: 413 })

  const result = await transcribe(audio, resolveKeys(request))
  if (result.mode === 'browser') return Response.json(result)
  return Response.json({ ...result, languageId: languageIdFromCode(result.languageCode) })
}
