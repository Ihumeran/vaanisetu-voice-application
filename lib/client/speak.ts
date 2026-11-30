import { post } from '@/lib/client/api'
import { browserLocale, languageById } from '@/lib/languages'

type SpeechResponse = { mode: 'audio'; mime: string; audio: string } | { mode: 'browser' }

export interface SpeakOptions {
  languageId: string
  /** Speak with the English voice whatever the user's language, for English practice. */
  english?: boolean
  pace?: number
  /** False when no server voice is configured, which skips a pointless request. */
  useServer: boolean
}

let generation = 0
let audio: HTMLAudioElement | null = null
let release: (() => void) | null = null

export function stopSpeaking() {
  generation += 1
  audio?.pause()
  audio = null
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  release?.()
  release = null
}

function playAudio(mime: string, base64: string) {
  return new Promise<boolean>((resolve) => {
    const element = new Audio(`data:${mime};base64,${base64}`)
    audio = element
    release = () => resolve(true)
    element.onended = () => resolve(true)
    element.onerror = () => resolve(false)
    element.play().catch(() => resolve(false))
  })
}

function browserSpeak(text: string, locale: string, pace: number) {
  return new Promise<void>((resolve) => {
    if (!('speechSynthesis' in window)) return resolve()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = locale
    utterance.rate = pace * 0.95
    const prefix = locale.slice(0, 2).toLowerCase()
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith(prefix))
    if (voice) utterance.voice = voice
    // Some browsers never fire onend for an unsupported language.
    const guard = setTimeout(resolve, 4000 + text.length * 120)
    const finish = () => {
      clearTimeout(guard)
      resolve()
    }
    release = finish
    utterance.onend = finish
    utterance.onerror = finish
    window.speechSynthesis.speak(utterance)
  })
}

/** Speaks with the server voice, falling back to the browser's own voice. Resolves when speech ends or is stopped. */
export async function speak(text: string, options: SpeakOptions) {
  stopSpeaking()
  const mine = ++generation
  const pace = options.pace ?? 1

  if (options.useServer) {
    const result = await post<SpeechResponse>('/api/tts', {
      text,
      lang: options.languageId,
      voice: options.english ? 'en-IN' : undefined,
      pace,
    })
    if (mine !== generation) return
    if (result?.mode === 'audio' && (await playAudio(result.mime, result.audio))) return
    if (mine !== generation) return
  }

  const voice = options.english ? 'en-IN' : languageById(options.languageId).voice
  await browserSpeak(text, browserLocale(voice), pace)
}
