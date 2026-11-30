import { post } from '@/lib/client/api'
import { respond } from '@/lib/client/flow'
import { fallbackText } from '@/lib/client/i18n'
import { listen, type ListenSession } from '@/lib/client/listen'
import { speak, stopSpeaking } from '@/lib/client/speak'
import { SAMPLE_POSTS, type Post } from '@/lib/data/community'
import { SAMPLE_BILLS, type Bill } from '@/lib/data/pension'
import type { Complaint } from '@/lib/data/ration'
import type { Verdict } from '@/lib/data/scam'
import type { ProofId } from '@/lib/data/schemes'
import type { Token } from '@/lib/data/tokens'
import { SAMPLE_CARDS, type WalletCard } from '@/lib/data/wallet'
import { prompt, PROMPTS, type PromptKey } from '@/lib/i18n'
import { browserLocale, languageById } from '@/lib/languages'
import { detectYesNo } from '@/lib/nlu/local'
import { isSectionId, sectionById } from '@/lib/sections'
import type { Attempt, Bilingual, CriticalDetail, ProviderStatus, SectionId, Slots, Understanding, VoiceState } from '@/lib/types'

export type ErrorKind = 'noise' | 'notHeard' | 'notUnderstood' | 'mic' | 'failed'
export type MessageTone = 'info' | 'safe' | 'warn' | 'alert'

export interface AssistantMessage {
  text: string
  english: string
  tone: MessageTone
}

/** Something read back to the user that waits for a spoken or tapped yes. */
export interface Pending {
  kind: 'understanding' | 'action'
  details: CriticalDetail[]
  lowConfidence: boolean
  understanding?: Understanding
  utterance?: string
  run?: () => void | Promise<void>
}

export interface AppData {
  token: Token | null
  have: ProofId[]
  cards: WalletCard[]
  shownCard: string | null
  unmasked: boolean
  complaintOpen: boolean
  issue: string
  note: string
  photo: string | null
  complaints: Complaint[]
  posts: Post[]
  postDraft: string
  postVideo: string | null
  placeId: string | null
  facts: string
  forumId: string | null
  formalFacts: string | null
  drafting: boolean
  lawyerRequests: string[]
  bills: Bill[]
  phrase: string
  english: string | null
  translating: boolean
  scamText: string
  verdict: Verdict | null
}

export interface State {
  voice: VoiceState
  error: ErrorKind | null
  speaking: boolean
  languageId: string
  name: string | undefined
  section: SectionId | 'home'
  highlight: SectionId | null
  slots: Slots
  heard: string
  heardLanguages: string[]
  interim: string
  message: AssistantMessage | null
  pending: Pending | null
  greeted: boolean
  handsFree: boolean
  simulateNoise: boolean
  attempts: Attempt[]
  source: string
  data: AppData
}

export interface SayOptions {
  tone?: MessageTone
  /** The message ends in a question, so hands-free mode listens again afterwards. */
  expectReply?: boolean
  /** Adds the spoken "say yes or no" and listens for the answer. */
  confirm?: boolean
}

const INITIAL: State = {
  voice: 'idle',
  error: null,
  speaking: false,
  languageId: 'hi',
  name: undefined,
  section: 'home',
  highlight: null,
  slots: {},
  heard: '',
  heardLanguages: [],
  interim: '',
  message: null,
  pending: null,
  greeted: false,
  handsFree: false,
  simulateNoise: false,
  attempts: [],
  source: '',
  data: {
    token: null,
    have: ['aadhaar'],
    cards: SAMPLE_CARDS,
    shownCard: null,
    unmasked: false,
    complaintOpen: false,
    issue: 'short',
    note: '',
    photo: null,
    complaints: [],
    posts: SAMPLE_POSTS,
    postDraft: '',
    postVideo: null,
    placeId: null,
    facts: '',
    forumId: null,
    formalFacts: null,
    drafting: false,
    lawyerRequests: [],
    bills: SAMPLE_BILLS,
    phrase: '',
    english: null,
    translating: false,
    scamText: '',
    verdict: null,
  },
}

const MIC_HELP: Bilingual = {
  en: 'I cannot use the microphone here. Please allow the microphone, or type your words, or tap a picture.',
  hi: 'मैं यहाँ माइक्रोफ़ोन इस्तेमाल नहीं कर पा रही। कृपया माइक्रोफ़ोन की अनुमति दीजिए, या लिखकर बताइए, या कोई तस्वीर दबाइए।',
}

const FAILED: Bilingual = {
  en: 'Something went wrong. Please try again.',
  hi: 'कुछ गड़बड़ हो गई। कृपया फिर कोशिश कीजिए।',
}

const welcome = (name: string | undefined): Bilingual => ({
  en: `Namaste${name ? ` ${name}` : ''}. Tell me what you need, or tap a picture.`,
  hi: `नमस्ते${name ? ` ${name} जी` : ''}। बताइए आपको क्या चाहिए, या कोई तस्वीर दबाइए।`,
})

const MODERATE_CONFIDENCE = 0.75
const POOR_RECOGNITION = 0.6
const SIMULATED_NOISE_MS = 1400

export type Engine = ReturnType<typeof createEngine>

export function createEngine() {
  let state = INITIAL
  const listeners = new Set<() => void>()
  let level = 0
  const levelListeners = new Set<() => void>()

  let status: ProviderStatus | undefined
  let session: ListenSession | null = null
  let serverSttFailed = false
  let lastTurnWasSpoken = false
  let speechId = 0
  let lastSpoken: { text: string; languageId: string; options: { english?: boolean; pace?: number } } | null = null
  const rendered = new Map<string, { text: string; speech: string }>()

  const get = () => state
  const patch = (change: Partial<State>) => {
    state = { ...state, ...change }
    listeners.forEach((listener) => listener())
  }
  const patchData = (change: Partial<AppData>) => patch({ data: { ...state.data, ...change } })
  const patchSlots = (change: Slots) => patch({ slots: { ...state.slots, ...change } })
  const setLevel = (value: number) => {
    level = value
    levelListeners.forEach((listener) => listener())
  }

  // ------------------------------------------------------------ speaking

  function serverCanSpeak(english: boolean) {
    if (!status) return false
    const englishOnly = status.keys.DEEPGRAM_API_KEY !== 'missing' || status.keys.GRADIUM_API_KEY !== 'missing'
    return status.capabilities.tts || (english && englishOnly)
  }

  /** Returns false when the speech was interrupted. */
  async function voice(text: string, languageId: string, options: { english?: boolean; pace?: number } = {}) {
    const id = ++speechId
    lastSpoken = { text, languageId, options }
    patch({ speaking: true })
    const english = options.english || languageById(languageId).voice === 'en-IN'
    await speak(text, { languageId, ...options, useServer: serverCanSpeak(english) })
    if (id !== speechId) return false
    patch({ speaking: false })
    return true
  }

  function hush() {
    speechId += 1
    stopSpeaking()
    if (state.speaking) patch({ speaking: false })
  }

  async function render(message: Bilingual, languageId: string) {
    if (languageId === 'en') return { text: message.en, speech: message.en }
    if (languageId === 'hi') return { text: message.hi, speech: message.hi }
    const key = `${languageId}|${message.en}`
    const cached = rendered.get(key)
    if (cached) return cached
    const result = await post<{ text?: string; speech?: string; provider?: string }>('/api/translate', {
      en: message.en,
      hi: message.hi,
      lang: languageId,
    })
    if (result?.text && result.speech) {
      const value = { text: result.text, speech: result.speech }
      if (result.provider !== 'untranslated') rendered.set(key, value)
      return value
    }
    const text = fallbackText(message, languageId)
    return { text, speech: text }
  }

  function listenAgain(forAnswer: boolean) {
    if (session || state.voice === 'listening' || state.voice === 'processing') return
    if (state.handsFree || (forAnswer && lastTurnWasSpoken)) void startListening()
  }

  async function say(message: Bilingual, options: SayOptions = {}): Promise<void> {
    const languageId = state.languageId
    const output = await render(message, languageId)
    patch({ message: { text: output.text, english: message.en, tone: options.tone ?? 'info' } })
    const question = options.confirm ? ` ${prompt(languageId, 'confirm').speech}` : ''
    const finished = await voice(`${output.speech}${question}`, languageId)
    if (finished && (options.confirm || options.expectReply)) listenAgain(!!options.confirm)
  }

  const sayEnglish = (text: string) => voice(text, 'en', { english: true, pace: 0.85 })

  async function sayPrompt(key: PromptKey, tone: MessageTone, languageId = state.languageId) {
    const line = prompt(languageId, key)
    patch({ message: { text: line.text, english: PROMPTS.en[key], tone } })
    return voice(line.speech, languageId)
  }

  async function confirmAction(message: Bilingual, details: CriticalDetail[], run: () => void | Promise<void>): Promise<void> {
    patch({ voice: 'confirming', error: null, pending: { kind: 'action', details, lowConfidence: false, run } })
    await say(message, { tone: 'warn', confirm: true })
  }

  // ------------------------------------------------------------ understanding

  async function problem(kind: 'noise' | 'notHeard') {
    patch({ voice: 'error', error: kind })
    await sayPrompt(kind, 'warn')
  }

  async function fail(kind: ErrorKind, message: Bilingual) {
    patch({ voice: 'error', error: kind })
    await say(message, { tone: 'warn' })
  }

  async function apply(understanding: Understanding, utterance: string): Promise<void> {
    const { text: _spokenContent, ...details } = understanding.slots
    const section = isSectionId(understanding.intent) ? understanding.intent : state.section
    patch({
      voice: 'idle',
      error: null,
      highlight: null,
      name: understanding.name ?? state.name,
      languageId: understanding.languageId,
      slots: { ...state.slots, ...details },
      section,
    })
    if (section === 'home') await say(welcome(state.name), { expectReply: true })
    else await respond(api, section, utterance, understanding.slots)
  }

  async function answer(yes: boolean) {
    const pending = state.pending
    if (!pending) return
    hush()
    patch({ pending: null, highlight: null, error: null })
    if (!yes) {
      patch({ voice: 'idle' })
      if (await sayPrompt('retry', 'info')) listenAgain(true)
      return
    }
    patch({ voice: 'processing' })
    if (pending.kind === 'understanding') await apply(pending.understanding!, pending.utterance ?? '')
    else await pending.run?.()
    if (state.voice === 'processing') patch({ voice: 'idle' })
  }

  async function handleUtterance(text: string, recognition: number) {
    patch({ heard: text, interim: '', voice: 'processing', error: null })

    if (state.pending) {
      const reply = detectYesNo(text)
      if (reply) return answer(reply === 'yes')
      // Anything else is a correction, so it is understood afresh.
      patch({ pending: null, highlight: null })
    }

    const result = await post<{ understanding: Understanding; attempts: Attempt[] }>('/api/understand', {
      text,
      lang: state.languageId,
      section: state.section,
      name: state.name,
    })
    if (!result) return fail('failed', FAILED)

    const understanding = result.understanding
    patch({ attempts: result.attempts, source: understanding.source, heardLanguages: understanding.detectedLanguages })
    const readBack = (tone: MessageTone): AssistantMessage => ({
      text: understanding.reply,
      english: understanding.replyEnglish,
      tone,
    })

    if (understanding.intent === 'out_of_scope') {
      patch({ voice: 'idle', message: readBack('warn') })
      await voice(understanding.speech, understanding.languageId)
      return
    }

    const nothingUseful =
      understanding.intent === 'unknown' && !understanding.name && Object.keys(understanding.slots).length === 0
    if (nothingUseful) {
      patch({ voice: 'error', error: 'notUnderstood', message: readBack('warn') })
      if (await voice(understanding.speech, understanding.languageId)) listenAgain(false)
      return
    }

    // Critical details are never assumed, and a shaky recognition is always checked.
    const lowConfidence = understanding.confidence < MODERATE_CONFIDENCE || recognition < POOR_RECOGNITION
    if (understanding.critical.length || lowConfidence || understanding.languageChanged) {
      patch({
        voice: 'confirming',
        highlight: isSectionId(understanding.intent) ? understanding.intent : null,
        pending: { kind: 'understanding', details: understanding.critical, lowConfidence, understanding, utterance: text },
        message: readBack('warn'),
      })
      const question = prompt(understanding.languageId, 'confirm').speech
      if (await voice(`${understanding.speech} ${question}`, understanding.languageId)) listenAgain(true)
      return
    }

    await apply(understanding, text)
  }

  // ------------------------------------------------------------ listening

  async function startListening() {
    if (session) return
    hush()
    patch({ voice: 'listening', error: null, interim: '' })

    if (state.simulateNoise) {
      setLevel(0.9)
      await new Promise((resolve) => setTimeout(resolve, SIMULATED_NOISE_MS))
      setLevel(0)
      return problem('noise')
    }

    session = listen({
      server: !!status?.capabilities.stt && !serverSttFailed,
      locale: browserLocale(languageById(state.languageId).voice),
      onLevel: setLevel,
      onInterim: (interim) => patch({ interim }),
      onCaptured: () => patch({ voice: 'processing' }),
    })
    const outcome = await session.done
    session = null
    setLevel(0)

    switch (outcome.kind) {
      case 'heard':
        lastTurnWasSpoken = true
        return handleUtterance(outcome.text, outcome.confidence)
      case 'noise':
        return problem('noise')
      case 'silence':
        return problem('notHeard')
      case 'cancelled':
        if (state.voice === 'listening') patch({ voice: state.pending ? 'confirming' : 'idle' })
        return
      case 'unavailable':
        if (outcome.serverFailed) {
          // Every speech provider failed; the browser's recogniser takes over from the next turn.
          serverSttFailed = true
          return problem('notHeard')
        }
        return fail('mic', MIC_HELP)
      case 'denied':
        return fail('mic', MIC_HELP)
    }
  }

  /** The voice button: greets on first use, then starts or finishes listening. */
  async function activate() {
    if (state.voice === 'listening') return session?.stop()
    if (state.voice === 'processing') return
    if (!state.greeted) {
      patch({ greeted: true })
      await sayPrompt('greet', 'info')
      if (state.voice === 'idle' && !session) await startListening()
      return
    }
    await startListening()
  }

  function cancel() {
    session?.cancel()
    hush()
  }

  async function submitText(text: string) {
    const trimmed = text.trim()
    if (!trimmed || state.voice === 'processing') return
    session?.cancel()
    hush()
    lastTurnWasSpoken = false
    patch({ greeted: true })
    await handleUtterance(trimmed, 1)
  }

  async function openSection(section: SectionId | 'home') {
    cancel()
    lastTurnWasSpoken = false
    patch({ section, pending: null, highlight: null, error: null, voice: 'idle', greeted: true })
    if (section !== 'home') await say(sectionById(section).ask, { expectReply: true })
  }

  async function setLanguage(languageId: string) {
    cancel()
    patch({ languageId, greeted: true })
    await sayPrompt('greet', 'info', languageId)
  }

  const api = {
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    get,
    getServerState: () => INITIAL,
    subscribeLevel: (listener: () => void) => {
      levelListeners.add(listener)
      return () => {
        levelListeners.delete(listener)
      }
    },
    getLevel: () => level,
    setStatus: (next: ProviderStatus | undefined) => {
      status = next
      serverSttFailed = false
    },
    patch,
    patchData,
    patchSlots,
    say,
    sayEnglish,
    repeat: () => (lastSpoken ? voice(lastSpoken.text, lastSpoken.languageId, lastSpoken.options) : Promise.resolve(false)),
    confirmAction,
    activate,
    cancel,
    hush,
    answer,
    submitText,
    openSection,
    setLanguage,
    /** Runs a section's response for a tap, exactly as a spoken request would. */
    run: (section: SectionId, utterance = '', said: Slots = {}): Promise<void> => {
      lastTurnWasSpoken = false
      return respond(api, section, utterance, said)
    },
  }
  return api
}
