import { chat, resolveKeys } from '@/lib/providers/server'

// Rewrites spoken case facts into numbered formal paragraphs for a first filing.
// Returns { text: null } when no language model is reachable; the client then
// keeps the facts in the citizen's own words.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { facts?: unknown; forum?: unknown } | null
  const facts = typeof body?.facts === 'string' ? body.facts.trim().slice(0, 1500) : ''
  if (!facts) return Response.json({ error: 'facts are required' }, { status: 400 })
  const forum = typeof body?.forum === 'string' ? body.forum.slice(0, 120) : 'the appropriate forum'

  const result = await chat<string>(
    [
      {
        role: 'system',
        content: `You help an Indian citizen prepare the "Facts of the case" section of a first complaint to ${forum}. Rewrite what they said as short numbered paragraphs in plain formal English. Use only what they said. Where a name, date, amount or address is missing, write a blank in square brackets such as [date] instead of inventing it. Do not give legal advice, cite sections, or predict the outcome. Output only the numbered paragraphs.`,
      },
      { role: 'user', content: facts },
    ],
    resolveKeys(request),
    { maxTokens: 700 },
  )
  return Response.json({ text: result.value, provider: result.provider, attempts: result.attempts })
}
