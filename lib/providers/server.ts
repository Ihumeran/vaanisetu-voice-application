import 'server-only'

import { languageById } from '@/lib/languages'
import {
  AllProvidersFailedError,
  fetchOrThrow,
  isUsableKey,
  ProviderError,
  withFallback,
  type Attempt,
  type ProviderStep,
} from '@/lib/providers/fallback'
import type { Bilingual, ProviderStatus } from '@/lib/types'

export const KEY_NAMES = [
  'SARVAM_API_KEY',
  'SARVAM_BACKUP_API_KEY',
  'GROQ_API_KEY',
  'GEMINI_API_KEY',
  'OPENROUTER_API_KEY',
  'DEEPGRAM_API_KEY',
  'GRADIUM_API_KEY',
  'ALT_INDIAN_VOICE_FALLBACK',
] as const

export type KeyName = (typeof KEY_NAMES)[number]

export interface Keys {
  values: Partial<Record<KeyName, string>>
  source: Record<KeyName, 'env' | 'override' | 'missing'>
}

const VOICE_FALLBACKS = ['browser', 'deepgram', 'gradium']

export function overridesAllowed() {
  return process.env.NODE_ENV !== 'production' || process.env.ALLOW_KEY_OVERRIDES === 'true'
}

function usable(name: KeyName, value: string | undefined) {
  if (name === 'ALT_INDIAN_VOICE_FALLBACK') return !!value && VOICE_FALLBACKS.includes(value.trim().toLowerCase())
  return isUsableKey(value)
}

/** Keys come from the environment; the developer panel may override them per request in development. */
export function resolveKeys(request: Request): Keys {
  let overrides: Record<string, unknown> = {}
  if (overridesAllowed()) {
    try {
      const header = request.headers.get('x-vaani-keys')
      if (header) overrides = JSON.parse(header)
    } catch {
      overrides = {}
    }
  }

  const keys: Keys = { values: {}, source: {} as Keys['source'] }
  for (const name of KEY_NAMES) {
    const override = typeof overrides[name] === 'string' ? (overrides[name] as string).trim() : undefined
    const fromEnv = process.env[name]?.trim()
    if (usable(name, override)) {
      keys.values[name] = override
      keys.source[name] = 'override'
    } else if (usable(name, fromEnv)) {
      keys.values[name] = fromEnv
      keys.source[name] = 'env'
    } else {
      keys.source[name] = 'missing'
    }
  }
  return keys
}

export function providerStatus(keys: Keys): ProviderStatus {
  const present = (name: KeyName) => keys.source[name] !== 'missing'
  const sarvam = present('SARVAM_API_KEY') || present('SARVAM_BACKUP_API_KEY')
  const chat = sarvam || present('GROQ_API_KEY') || present('GEMINI_API_KEY') || present('OPENROUTER_API_KEY')
  return {
    keys: keys.source,
    capabilities: {
      tts: sarvam,
      stt: sarvam || present('GROQ_API_KEY') || present('DEEPGRAM_API_KEY'),
      understand: chat,
      translate: chat,
    },
    voiceFallback: keys.values.ALT_INDIAN_VOICE_FALLBACK?.toLowerCase() ?? 'browser',
    overridesAllowed: overridesAllowed(),
  }
}

async function run<T>(steps: ProviderStep<T>[], timeoutMs = 20_000) {
  try {
    return await withFallback(steps, { timeoutMs })
  } catch (error) {
    if (error instanceof AllProvidersFailedError) return { provider: null, value: null, attempts: error.attempts }
    throw error
  }
}

const sarvamHeaders = (key: string | undefined) => ({ 'api-subscription-key': key ?? '' })

// ---------------------------------------------------------------- text to speech

export type SpeechResult =
  | { mode: 'audio'; provider: string; mime: string; audio: string; attempts: Attempt[] }
  | { mode: 'browser'; attempts: Attempt[] }

export async function synthesize(text: string, voice: string, keys: Keys, pace = 1): Promise<SpeechResult> {
  const { SARVAM_API_KEY, SARVAM_BACKUP_API_KEY, DEEPGRAM_API_KEY, GRADIUM_API_KEY, ALT_INDIAN_VOICE_FALLBACK } = keys.values
  const input = text.slice(0, 2400)
  type Audio = { mime: string; audio: string }
  const encode = async (response: Response) => Buffer.from(await response.arrayBuffer()).toString('base64')

  const sarvam: ProviderStep<Audio> = {
    name: 'sarvam',
    key: SARVAM_API_KEY,
    run: async (signal) => {
      const response = await fetchOrThrow('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        signal,
        headers: { ...sarvamHeaders(SARVAM_API_KEY), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: input,
          language_code: voice,
          model: 'bulbul:v3',
          pace,
          output_audio_codec: 'mp3',
          enable_preprocessing: true,
        }),
      })
      const data = (await response.json()) as { audios?: string[] }
      if (!data.audios?.length) throw new ProviderError('No audio returned', { reason: 'server' })
      return { mime: 'audio/mpeg', audio: data.audios.join('') }
    },
  }

  // Deepgram and Gradium have no Indian-language voices, so they only cover English.
  const english = voice === 'en-IN'
  const deepgram: ProviderStep<Audio> = {
    name: 'deepgram',
    key: DEEPGRAM_API_KEY,
    enabled: english,
    run: async (signal) => {
      const response = await fetchOrThrow('https://api.deepgram.com/v1/speak?model=aura-2-thalia-en', {
        method: 'POST',
        signal,
        headers: { Authorization: `Token ${DEEPGRAM_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: input.slice(0, 1900) }),
      })
      return { mime: 'audio/mpeg', audio: await encode(response) }
    },
  }
  const gradium: ProviderStep<Audio> = {
    name: 'gradium',
    key: GRADIUM_API_KEY,
    enabled: english,
    run: async (signal) => {
      const response = await fetchOrThrow('https://api.gradium.ai/api/speech/tts', {
        method: 'POST',
        signal,
        headers: { 'x-api-key': GRADIUM_API_KEY ?? '', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: input,
          voice_id: process.env.GRADIUM_VOICE_ID || 'Bla6SbVMczYnOhfK',
          output_format: 'wav',
          only_audio: true,
        }),
      })
      return { mime: 'audio/wav', audio: await encode(response) }
    },
  }

  const sarvamBackup: ProviderStep<Audio> = {
    ...sarvam,
    name: 'sarvam-backup',
    key: SARVAM_BACKUP_API_KEY,
    run: async (signal) => {
      const response = await fetchOrThrow('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        signal,
        headers: { ...sarvamHeaders(SARVAM_BACKUP_API_KEY), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: input,
          language_code: voice,
          model: 'bulbul:v3',
          pace,
          output_audio_codec: 'mp3',
          enable_preprocessing: true,
        }),
      })
      const data = (await response.json()) as { audios?: string[] }
      if (!data.audios?.length) throw new ProviderError('No audio returned', { reason: 'server' })
      return { mime: 'audio/mpeg', audio: data.audios.join('') }
    },
  }

  const preference = ALT_INDIAN_VOICE_FALLBACK?.toLowerCase()
  const alternates = preference === 'browser' ? [] : preference === 'gradium' ? [gradium, deepgram] : [deepgram, gradium]
  const result = await run([sarvam, sarvamBackup, ...alternates])
  if (!result.value) return { mode: 'browser', attempts: result.attempts }
  return { mode: 'audio', provider: result.provider!, ...result.value, attempts: result.attempts }
}

// ---------------------------------------------------------------- speech to text

export type TranscriptResult =
  | { mode: 'server'; provider: string; transcript: string; languageCode?: string; confidence: number; attempts: Attempt[] }
  | { mode: 'browser'; attempts: Attempt[] }

export async function transcribe(file: File, keys: Keys): Promise<TranscriptResult> {
  const { SARVAM_API_KEY, SARVAM_BACKUP_API_KEY, GROQ_API_KEY, DEEPGRAM_API_KEY } = keys.values
  type Heard = { transcript: string; languageCode?: string; confidence: number }

  const result = await run<Heard>(
    [
      {
        name: 'sarvam',
        key: SARVAM_API_KEY,
        run: async (signal) => {
          const form = new FormData()
          form.append('file', file, file.name || 'speech.webm')
          form.append('model', 'saaras:v4')
          // codemix keeps English words in Latin script and Indic words in native script.
          form.append('mode', 'codemix')
          form.append('language_code', 'unknown')
          const response = await fetchOrThrow('https://api.sarvam.ai/speech-to-text', {
            method: 'POST',
            signal,
            headers: sarvamHeaders(SARVAM_API_KEY),
            body: form,
          })
          const data = (await response.json()) as {
            transcript?: string
            language_code?: string | null
            language_probability?: number | null
          }
          return {
            transcript: data.transcript ?? '',
            languageCode: data.language_code ?? undefined,
            confidence: data.language_probability ?? 0.8,
          }
        },
      },
      {
        name: 'sarvam-backup',
        key: SARVAM_BACKUP_API_KEY,
        run: async (signal) => {
          const form = new FormData()
          form.append('file', file, file.name || 'speech.webm')
          form.append('model', 'saaras:v4')
          form.append('mode', 'codemix')
          form.append('language_code', 'unknown')
          const response = await fetchOrThrow('https://api.sarvam.ai/speech-to-text', {
            method: 'POST',
            signal,
            headers: sarvamHeaders(SARVAM_BACKUP_API_KEY),
            body: form,
          })
          const data = (await response.json()) as {
            transcript?: string
            language_code?: string | null
            language_probability?: number | null
          }
          return {
            transcript: data.transcript ?? '',
            languageCode: data.language_code ?? undefined,
            confidence: data.language_probability ?? 0.8,
          }
        },
      },
      {
        name: 'groq',
        key: GROQ_API_KEY,
        run: async (signal) => {
          const form = new FormData()
          form.append('file', file, file.name || 'speech.webm')
          form.append('model', 'whisper-large-v3')
          form.append('response_format', 'verbose_json')
          const response = await fetchOrThrow('https://api.groq.com/openai/v1/audio/transcriptions', {
            method: 'POST',
            signal,
            headers: { Authorization: `Bearer ${GROQ_API_KEY}` },
            body: form,
          })
          const data = (await response.json()) as {
            text?: string
            language?: string
            segments?: { avg_logprob?: number }[]
          }
          const logprob = data.segments?.[0]?.avg_logprob
          return {
            transcript: data.text?.trim() ?? '',
            languageCode: data.language,
            confidence: typeof logprob === 'number' ? Math.min(0.95, Math.exp(logprob)) : 0.7,
          }
        },
      },
      {
        name: 'deepgram',
        key: DEEPGRAM_API_KEY,
        run: async (signal) => {
          const response = await fetchOrThrow(
            'https://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true',
            {
              method: 'POST',
              signal,
              headers: { Authorization: `Token ${DEEPGRAM_API_KEY}`, 'Content-Type': file.type || 'audio/webm' },
              body: Buffer.from(await file.arrayBuffer()),
            },
          )
          const data = (await response.json()) as {
            results?: { channels?: { alternatives?: { transcript?: string; confidence?: number; languages?: string[] }[] }[] }
          }
          const best = data.results?.channels?.[0]?.alternatives?.[0]
          return {
            transcript: best?.transcript ?? '',
            languageCode: best?.languages?.[0],
            confidence: best?.confidence ?? 0.7,
          }
        },
      },
    ],
    30_000,
  )

  if (!result.value) return { mode: 'browser', attempts: result.attempts }
  return { mode: 'server', provider: result.provider!, ...result.value, attempts: result.attempts }
}

// ---------------------------------------------------------------- language model

export interface ChatMessage {
  role: 'system' | 'user'
  content: string
}

async function complete(
  url: string,
  headers: Record<string, string>,
  body: Record<string, unknown>,
  signal: AbortSignal,
) {
  const response = await fetchOrThrow(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
  const data = (await response.json()) as { choices?: { message?: { content?: string | null } }[] }
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    throw new ProviderError('Empty completion', { reason: 'server' })
  }
  return content.trim()
}

function parseJson(content: string): Record<string, unknown> {
  const start = content.indexOf('{')
  const end = content.lastIndexOf('}')
  if (start === -1 || end <= start) throw new ProviderError('Model did not return JSON', { reason: 'server' })
  try {
    return JSON.parse(content.slice(start, end + 1))
  } catch {
    throw new ProviderError('Model returned invalid JSON', { reason: 'server' })
  }
}

export async function chat<T = string>(
  messages: ChatMessage[],
  keys: Keys,
  options: { json?: boolean; maxTokens?: number } = {},
): Promise<{ provider: string | null; value: T | null; attempts: Attempt[] }> {
  const { SARVAM_API_KEY, SARVAM_BACKUP_API_KEY, GROQ_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY } = keys.values
  const base = {
    messages,
    temperature: 0.2,
    max_tokens: options.maxTokens ?? 900,
    ...(options.json ? { response_format: { type: 'json_object' } } : {}),
  }
  const finish = (content: string) => (options.json ? parseJson(content) : content) as T
  const bearer = (key: string | undefined) => ({ Authorization: `Bearer ${key}` })

  return run<T>(
    [
      {
        name: 'sarvam',
        key: SARVAM_API_KEY,
        run: async (signal) =>
          finish(
            await complete(
              'https://api.sarvam.ai/v1/chat/completions',
              { ...sarvamHeaders(SARVAM_API_KEY), ...bearer(SARVAM_API_KEY) },
              { ...base, model: process.env.SARVAM_CHAT_MODEL || 'sarvam-105b-conversations' },
              signal,
            ),
          ),
      },
      {
        name: 'sarvam-backup',
        key: SARVAM_BACKUP_API_KEY,
        run: async (signal) =>
          finish(
            await complete(
              'https://api.sarvam.ai/v1/chat/completions',
              { ...sarvamHeaders(SARVAM_BACKUP_API_KEY), ...bearer(SARVAM_BACKUP_API_KEY) },
              { ...base, model: process.env.SARVAM_CHAT_MODEL || 'sarvam-105b-conversations' },
              signal,
            ),
          ),
      },
      {
        name: 'groq',
        key: GROQ_API_KEY,
        run: async (signal) =>
          finish(
            await complete(
              'https://api.groq.com/openai/v1/chat/completions',
              bearer(GROQ_API_KEY),
              { ...base, model: process.env.GROQ_CHAT_MODEL || 'openai/gpt-oss-120b', reasoning_effort: 'low', max_tokens: 2000 },
              signal,
            ),
          ),
      },
      {
        name: 'gemini',
        key: GEMINI_API_KEY,
        run: async (signal) =>
          finish(
            await complete(
              'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
              bearer(GEMINI_API_KEY),
              { ...base, model: process.env.GEMINI_CHAT_MODEL || 'gemini-3.8-flash', reasoning_effort: 'low', max_tokens: 2000 },
              signal,
            ),
          ),
      },
      {
        name: 'openrouter',
        key: OPENROUTER_API_KEY,
        run: async (signal) =>
          finish(
            await complete(
              'https://openrouter.ai/api/v1/chat/completions',
              { ...bearer(OPENROUTER_API_KEY), 'X-Title': 'VaaniSetu' },
              { ...base, model: process.env.OPENROUTER_CHAT_MODEL || 'openrouter/free', max_tokens: 2000 },
              signal,
            ),
          ),
      },
    ],
    25_000,
  )
}

// ---------------------------------------------------------------- translation

const CODE_NAMES: Record<string, string> = {
  'en-IN': 'English', 'hi-IN': 'Hindi', 'bn-IN': 'Bengali', 'gu-IN': 'Gujarati', 'kn-IN': 'Kannada',
  'ml-IN': 'Malayalam', 'mr-IN': 'Marathi', 'od-IN': 'Odia', 'pa-IN': 'Punjabi', 'ta-IN': 'Tamil',
  'te-IN': 'Telugu', 'as-IN': 'Assamese', 'brx-IN': 'Bodo', 'doi-IN': 'Dogri', 'kok-IN': 'Konkani',
  'ks-IN': 'Kashmiri', 'mai-IN': 'Maithili', 'mni-IN': 'Manipuri', 'ne-IN': 'Nepali', 'sa-IN': 'Sanskrit',
  'sat-IN': 'Santali', 'sd-IN': 'Sindhi', 'ur-IN': 'Urdu',
}

const translationCache = new Map<string, { text: string; provider: string }>()

export async function translate(text: string, from: string, to: string, keys: Keys, dialect?: string) {
  if (from === to && !dialect) return { text, provider: 'builtin', attempts: [] as Attempt[] }
  const cacheKey = `${from}>${to}>${dialect ?? ''}>${text}`
  const cached = translationCache.get(cacheKey)
  if (cached) return { ...cached, attempts: [] as Attempt[] }

  const attempts: Attempt[] = []
  let outcome: { text: string; provider: string } | null = null

  // Sarvam's translation model covers the 22 scheduled languages; dialects go to the language model.
  if (!dialect) {
    const result = await run<string>([
      {
        name: 'sarvam',
        key: keys.values.SARVAM_API_KEY,
        run: async (signal) => {
          const response = await fetchOrThrow('https://api.sarvam.ai/translate', {
            method: 'POST',
            signal,
            headers: { ...sarvamHeaders(keys.values.SARVAM_API_KEY), 'Content-Type': 'application/json' },
            body: JSON.stringify({
              input: text.slice(0, 1900),
              source_language_code: from,
              target_language_code: to,
              model: 'sarvam-translate:v1',
            }),
          })
          const data = (await response.json()) as { translated_text?: string }
          if (!data.translated_text) throw new ProviderError('Empty translation', { reason: 'server' })
          return data.translated_text
        },
      },
      {
        name: 'sarvam-backup',
        key: keys.values.SARVAM_BACKUP_API_KEY,
        run: async (signal) => {
          const response = await fetchOrThrow('https://api.sarvam.ai/translate', {
            method: 'POST',
            signal,
            headers: { ...sarvamHeaders(keys.values.SARVAM_BACKUP_API_KEY), 'Content-Type': 'application/json' },
            body: JSON.stringify({
              input: text.slice(0, 1900),
              source_language_code: from,
              target_language_code: to,
              model: 'sarvam-translate:v1',
            }),
          })
          const data = (await response.json()) as { translated_text?: string }
          if (!data.translated_text) throw new ProviderError('Empty translation', { reason: 'server' })
          return data.translated_text
        },
      },
    ])
    attempts.push(...result.attempts)
    if (result.value) outcome = { text: result.value, provider: 'sarvam' }
  }

  if (!outcome) {
    const target = dialect ?? CODE_NAMES[to] ?? to
    const result = await chat<string>(
      [
        {
          role: 'system',
          content: `Translate the user's text from ${CODE_NAMES[from] ?? from} to ${target} for an Indian citizen with little schooling. Use simple everyday words and the native script. Keep names, numbers and rupee amounts unchanged. Output only the translation.`,
        },
        { role: 'user', content: text.slice(0, 1900) },
      ],
      keys,
    )
    attempts.push(...result.attempts)
    if (result.value && result.provider) outcome = { text: result.value, provider: result.provider }
  }

  if (!outcome) return { text: null, provider: null, attempts }
  if (translationCache.size > 500) translationCache.clear()
  translationCache.set(cacheKey, outcome)
  return { ...outcome, attempts }
}

async function render(message: Bilingual, code: string, keys: Keys, dialect?: string) {
  if (!dialect && code === 'en-IN') return { text: message.en, provider: 'builtin' }
  if (!dialect && code === 'hi-IN') return { text: message.hi, provider: 'builtin' }
  const translated = await translate(message.en, 'en-IN', code, keys, dialect)
  if (translated.text) return { text: translated.text, provider: translated.provider! }
  // Nothing could translate: show the closest built-in wording rather than failing.
  return { text: code === 'en-IN' ? message.en : code === 'hi-IN' || dialect ? message.hi : message.en, provider: 'untranslated' }
}

/** Renders an app message for a user: `text` for the screen, `speech` for the voice. */
export async function localize(message: Bilingual, languageId: string, keys: Keys) {
  const language = languageById(languageId)
  // A dialect is only attempted when a language model is available to write it.
  const canWriteDialect = language.group === 'regional' && providerStatus(keys).capabilities.translate
  let shown = await render(message, language.translate, keys, canWriteDialect ? language.name : undefined)
  if (canWriteDialect && shown.provider === 'untranslated') shown = await render(message, language.translate, keys)
  const speech = language.voiceReadsNative ? shown.text : (await render(message, language.voice, keys)).text
  return { text: shown.text, speech, provider: shown.provider }
}
