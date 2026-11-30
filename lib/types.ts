export type SectionId =
  | 'tokens'
  | 'schemes'
  | 'renewals'
  | 'wallet'
  | 'ration'
  | 'community'
  | 'map'
  | 'legal'
  | 'pension'
  | 'english'
  | 'scam'

export type VoiceState = 'idle' | 'listening' | 'processing' | 'confirming' | 'error'

export interface Bilingual {
  en: string
  hi: string
}

export type Category = 'SC' | 'ST' | 'OBC' | 'EWS' | 'General'

export interface Slots {
  age?: number
  state?: string
  income?: number
  category?: Category
  gender?: 'female' | 'male'
  occupation?: 'farmer' | 'vendor' | 'artisan' | 'labourer' | 'student'
  disability?: boolean
  widow?: boolean
  rural?: boolean
  members?: number
  cardType?: 'AAY' | 'PHH'
  purpose?: string
  document?: 'aadhaar' | 'pan' | 'residence'
  placeType?: 'meseva' | 'police' | 'office' | 'court' | 'lawyer' | 'aadhaar'
  month?: string
  /** The utterance itself, for sections whose input is free speech (facts, message, phrase). */
  text?: string
}

export interface CriticalDetail {
  label: Bilingual
  value: string
}

export type Intent = SectionId | 'unknown' | 'out_of_scope'

export interface Understanding {
  intent: Intent
  name?: string
  languageId: string
  languageChanged: boolean
  detectedLanguages: string[]
  slots: Slots
  critical: CriticalDetail[]
  confidence: number
  /** Read-back shown on screen, in the user's language and script. */
  reply: string
  /** Read-back handed to the voice; differs when the voice cannot read the display script. */
  speech: string
  replyEnglish: string
  source: string
}

export interface Attempt {
  provider: string
  ok: boolean
  reason?: string
  status?: number
  message?: string
  ms: number
}

export interface ProviderStatus {
  keys: Record<string, 'env' | 'override' | 'missing'>
  capabilities: { tts: boolean; stt: boolean; understand: boolean; translate: boolean }
  voiceFallback: string
  overridesAllowed: boolean
}
