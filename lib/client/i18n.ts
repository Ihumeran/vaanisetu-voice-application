import { post } from '@/lib/client/api'
import { languageById } from '@/lib/languages'
import type { Bilingual } from '@/lib/types'

// Screen labels are written in English and Hindi. Every other language is
// translated on demand, many labels per request, and cached for the session.

const BATCH_SIZE = 25
const RETRY_AFTER_MS = 2 * 60_000

const cache = new Map<string, Map<string, string>>()
const waiting = new Map<string, Set<string>>()
const inFlight = new Map<string, Set<string>>()
const failedAt = new Map<string, number>()
const listeners = new Set<() => void>()
let version = 0
let timer: ReturnType<typeof setTimeout> | null = null

/** The closest built-in wording a speaker of this language can use until a translation arrives. */
export function fallbackText(message: Bilingual, languageId: string) {
  const language = languageById(languageId)
  return language.voiceLang === 'hi' && !language.rtl ? message.hi : message.en
}

export function localText(message: Bilingual, languageId: string) {
  if (languageId === 'en') return message.en
  if (languageId === 'hi') return message.hi
  const hit = cache.get(languageId)?.get(message.en)
  if (hit) return hit
  request(languageId, message.en)
  return fallbackText(message, languageId)
}

function request(languageId: string, english: string) {
  if (typeof window === 'undefined') return
  if (Date.now() - (failedAt.get(languageId) ?? 0) < RETRY_AFTER_MS) return
  if (inFlight.get(languageId)?.has(english)) return
  const queue = waiting.get(languageId) ?? new Set<string>()
  queue.add(english)
  waiting.set(languageId, queue)
  timer ??= setTimeout(flush, 80)
}

async function flush() {
  timer = null
  const jobs = [...waiting.entries()]
  waiting.clear()
  await Promise.all(
    jobs.flatMap(([languageId, queue]) => {
      const items = [...queue]
      const flying = inFlight.get(languageId) ?? new Set<string>()
      items.forEach((item) => flying.add(item))
      inFlight.set(languageId, flying)
      const batches: string[][] = []
      for (let start = 0; start < items.length; start += BATCH_SIZE) batches.push(items.slice(start, start + BATCH_SIZE))
      return batches.map(async (batch) => {
        const result = await post<{ items: string[] | null }>('/api/translate', { items: batch, lang: languageId })
        batch.forEach((item) => flying.delete(item))
        if (!result?.items) {
          failedAt.set(languageId, Date.now())
          return
        }
        const store = cache.get(languageId) ?? new Map<string, string>()
        batch.forEach((item, index) => store.set(item, result.items![index]))
        cache.set(languageId, store)
      })
    }),
  )
  version += 1
  listeners.forEach((listener) => listener())
}

/** Call after provider keys change so labels are tried again. */
export function retryTranslations() {
  failedAt.clear()
  version += 1
  listeners.forEach((listener) => listener())
}

export function subscribeTranslations(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const translationVersion = () => version
export const serverTranslationVersion = () => 0
