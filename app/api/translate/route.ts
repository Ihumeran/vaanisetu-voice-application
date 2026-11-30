import { languageById } from '@/lib/languages'
import { chat, localize, providerStatus, resolveKeys, translate } from '@/lib/providers/server'

const MAX_LABELS = 30

// Three shapes:
//   { items: string[], lang }    -> English screen labels translated together in one call
//   { en, hi, lang }             -> an app message rendered for the user's language
//   { phrase, lang, to: 'en' }   -> the user's own sentence turned into English
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const lang = typeof body?.lang === 'string' ? body.lang : 'hi'
  const keys = resolveKeys(request)

  if (typeof body?.phrase === 'string' && body.phrase.trim()) {
    const language = languageById(lang)
    const result = await translate(
      body.phrase.trim().slice(0, 600),
      language.translate,
      'en-IN',
      keys,
      // Dialects have no translation model, so the language model handles them by name.
      language.group === 'regional' || language.id === 'en' ? 'English' : undefined,
    )
    return Response.json(result)
  }

  if (Array.isArray(body?.items)) {
    const items = body.items
      .filter((item): item is string => typeof item === 'string' && !!item.trim())
      .slice(0, MAX_LABELS)
      .map((item) => item.slice(0, 400))
    if (!items.length || !providerStatus(keys).capabilities.translate) return Response.json({ items: null })
    const result = await chat<{ t?: unknown }>(
      [
        {
          role: 'system',
          content: `Translate each English screen label of a government-services app into ${languageById(lang).name} for an Indian citizen with little schooling. Use simple everyday words in the native script. Keep names, numbers and rupee amounts unchanged. Return ONLY a JSON object {"t": [...]} with exactly ${items.length} strings in the same order.`,
        },
        { role: 'user', content: JSON.stringify(items) },
      ],
      keys,
      { json: true, maxTokens: 2000 },
    )
    const translated = result.value?.t
    const valid =
      Array.isArray(translated) &&
      translated.length === items.length &&
      translated.every((item) => typeof item === 'string' && item.trim())
    return Response.json({ items: valid ? translated : null, provider: result.provider })
  }

  const en = typeof body?.en === 'string' ? body.en.trim().slice(0, 1800) : ''
  if (!en) return Response.json({ error: 'en is required' }, { status: 400 })
  const hi = typeof body?.hi === 'string' && body.hi.trim() ? body.hi.trim().slice(0, 1800) : en
  return Response.json(await localize({ en, hi }, lang, keys))
}
