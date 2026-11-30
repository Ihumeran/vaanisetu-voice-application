import { postForm } from '@/lib/client/api'

export type ListenOutcome =
  | { kind: 'heard'; text: string; confidence: number; provider: string }
  | { kind: 'noise' | 'silence' | 'cancelled' | 'denied' }
  | { kind: 'unavailable'; serverFailed?: boolean }

export interface ListenSession {
  /** Finish now and use what was said so far. */
  stop: () => void
  /** Throw away what was said. */
  cancel: () => void
  done: Promise<ListenOutcome>
}

export interface ListenOptions {
  /** True when a server speech-to-text provider is configured. */
  server: boolean
  locale: string
  onLevel: (level: number) => void
  onInterim: (text: string) => void
  onCaptured: () => void
}

interface RecognitionResult {
  isFinal: boolean
  0: { transcript: string; confidence: number }
}
interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type RecognitionConstructor = new () => Recognition

function browserRecognition(): RecognitionConstructor | undefined {
  const scope = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition
}

const canRecord = () => !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'

export function canListen(server: boolean) {
  if (typeof window === 'undefined') return false
  return (server && canRecord()) || !!browserRecognition()
}

// Loudness is the RMS of the waveform, where 1 is full scale.
const VOICE_RMS = 0.02
const NOISY_ROOM_RMS = 0.05
const NOISE_CHECK_AFTER_MS = 2500
const GIVE_UP_AFTER_MS = 7000
const PAUSE_ENDS_SPEECH_MS = 1600
const MAX_LENGTH_MS = 20_000

type StopReason = 'stop' | 'cancel' | 'pause' | 'silence' | 'noise'

function record(options: ListenOptions): ListenSession {
  let requested: StopReason | null = null
  let finish: (reason: StopReason) => void = (reason) => {
    requested = reason
  }

  const done = (async (): Promise<ListenOutcome> => {
    let stream: MediaStream
    try {
      // Noise suppression stays off so a loud room can be measured and reported to the user.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
      })
    } catch {
      return { kind: 'denied' }
    }

    const context = new AudioContext()
    const analyser = context.createAnalyser()
    analyser.fftSize = 1024
    context.createMediaStreamSource(stream).connect(analyser)
    const wave = new Float32Array(analyser.fftSize)

    const recorder = new MediaRecorder(stream)
    const chunks: Blob[] = []
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data)
    }
    const recorderStopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve()
    })
    recorder.start()

    const reason = await new Promise<StopReason>((resolve) => {
      const levels: number[] = []
      const startedAt = performance.now()
      let lastVoiceAt = 0
      let spoke = false
      const end = (value: StopReason) => {
        clearInterval(timer)
        resolve(value)
      }
      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(wave)
        let sum = 0
        for (const sample of wave) sum += sample * sample
        const rms = Math.sqrt(sum / wave.length)
        levels.push(rms)
        const quietest = [...levels].sort((a, b) => a - b)[Math.floor(levels.length * 0.2)]
        const elapsed = performance.now() - startedAt
        options.onLevel(Math.min(1, rms * 6))

        if (rms > Math.max(VOICE_RMS, quietest * 2.5)) {
          spoke = true
          lastVoiceAt = elapsed
        }
        if (elapsed > NOISE_CHECK_AFTER_MS && quietest > NOISY_ROOM_RMS) end('noise')
        else if (!spoke && elapsed > GIVE_UP_AFTER_MS) end('silence')
        else if (spoke && elapsed - lastVoiceAt > PAUSE_ENDS_SPEECH_MS) end('pause')
        else if (elapsed > MAX_LENGTH_MS) end('pause')
      }, 60)
      finish = end
      if (requested) end(requested)
    })

    recorder.stop()
    await recorderStopped
    stream.getTracks().forEach((track) => track.stop())
    void context.close()
    options.onLevel(0)

    if (reason === 'cancel') return { kind: 'cancelled' }
    if (reason === 'noise' || reason === 'silence') return { kind: reason }

    options.onCaptured()
    const type = recorder.mimeType || 'audio/webm'
    const form = new FormData()
    form.append('audio', new Blob(chunks, { type }), `speech.${type.includes('mp4') ? 'mp4' : 'webm'}`)
    const result = await postForm<{ mode: string; transcript?: string; confidence?: number; provider?: string }>('/api/stt', form)
    if (!result || result.mode !== 'server') return { kind: 'unavailable', serverFailed: true }
    const text = result.transcript?.trim() ?? ''
    if (!text) return { kind: 'silence' }
    return { kind: 'heard', text, confidence: result.confidence ?? 0.8, provider: result.provider ?? 'server' }
  })()

  return { stop: () => finish('stop'), cancel: () => finish('cancel'), done }
}

function recognise(options: ListenOptions, Recognition: RecognitionConstructor): ListenSession {
  const recognition = new Recognition()
  let cancelled = false

  const done = new Promise<ListenOutcome>((resolve) => {
    let heard = ''
    let confidence = 0.8
    let failure: ListenOutcome | null = null

    recognition.lang = options.locale
    recognition.interimResults = true
    recognition.continuous = false
    recognition.onresult = (event) => {
      let interim = ''
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index]
        if (result.isFinal) {
          heard += result[0].transcript
          if (result[0].confidence > 0) confidence = result[0].confidence
        } else {
          interim += result[0].transcript
        }
      }
      options.onInterim(`${heard}${interim}`)
    }
    recognition.onerror = (event) => {
      if (event.error === 'no-speech') failure = { kind: 'silence' }
      else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') failure = { kind: 'denied' }
      else if (event.error === 'aborted') failure = { kind: 'cancelled' }
      else failure = { kind: 'unavailable' }
    }
    recognition.onend = () => {
      options.onLevel(0)
      if (cancelled) resolve({ kind: 'cancelled' })
      else if (heard.trim()) resolve({ kind: 'heard', text: heard.trim(), confidence, provider: 'browser' })
      else resolve(failure ?? { kind: 'silence' })
    }
    try {
      recognition.start()
      options.onLevel(0.45)
    } catch {
      resolve({ kind: 'unavailable' })
    }
  })

  return {
    stop: () => recognition.stop(),
    cancel: () => {
      cancelled = true
      recognition.abort()
    },
    done,
  }
}

/** Hears one utterance: server speech-to-text when configured, otherwise the browser's recogniser. */
export function listen(options: ListenOptions): ListenSession {
  if (options.server && canRecord()) return record(options)
  const Recognition = browserRecognition()
  if (Recognition) return recognise(options, Recognition)
  return { stop: () => {}, cancel: () => {}, done: Promise.resolve({ kind: 'unavailable' }) }
}
