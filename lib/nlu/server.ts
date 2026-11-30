import 'server-only'

import { LANGUAGES, languageById } from '@/lib/languages'
import { criticalDetails, readBack, understandLocally, type Context, type Draft } from '@/lib/nlu/local'
import { chat, localize, type Keys } from '@/lib/providers/server'
import { BOUNDARY, isSectionId, NOT_UNDERSTOOD, SECTIONS } from '@/lib/sections'
import type { Attempt, Slots, Understanding } from '@/lib/types'

const SYSTEM = `You are the understanding engine of VaaniSetu, a voice-first civic helper for Indian citizens, many of whom cannot read.
The user speaks any Indian language or dialect and often switches language mid-sentence (Hindi + English + Bhojpuri, Tamil + English, and so on). Read the whole utterance as one sentence and combine the meaning of every part. Speech recognition may have mangled words; use context, but never invent facts.

Return ONLY a JSON object:
{
  "intent": one of ${SECTIONS.map((section) => `"${section.id}"`).join(', ')}, "unknown", "out_of_scope",
  "name": the user's own name if they said it, else null,
  "language": id of the language the user wants to be answered in, from [${LANGUAGES.map((language) => `${language.id}=${language.name}`).join(', ')}], else null. Romanised Hindi counts as hi.,
  "detected_languages": English names of every language heard,
  "slots": {
    "age": integer or null, "state": English name of the Indian state or null, "income": yearly income in rupees as an integer or null,
    "category": "SC" | "ST" | "OBC" | "EWS" | "General" | null, "gender": "female" | "male" | null,
    "occupation": "farmer" | "vendor" | "artisan" | "labourer" | "student" | null,
    "disability": true or null, "widow": true or null, "rural": true or null, "members": integer or null,
    "cardType": "AAY" | "PHH" | null, "purpose": short English name of the certificate or work wanted, or null,
    "document": "aadhaar" | "pan" | "residence" | null,
    "placeType": "meseva" | "police" | "office" | "court" | "lawyer" | "aadhaar" | null,
    "month": English month name, "current", "previous" or null,
    "text": for legal (case facts), scam (what the caller or message said), english (the sentence to learn) and community (the post) the user's content in their own words and script with the request wrapper removed, else null
  },
  "confidence": 0 to 1,
  "reply": a short warm read-back in the user's language and native script
}

Intents:
${SECTIONS.map((section) => `- ${section.id}: ${section.blurb}`).join('\n')}
- out_of_scope: medical diagnosis or treatment, school or college exam tutoring, business ERP accounting, or bypassing biometrics, OTPs or court authority.

Rules:
- Convert spoken numbers in any language to digits. A slot is null unless the user actually said it.
- If the utterance only adds details and names no service, keep "current_section" as the intent.
- Lower confidence below 0.75 whenever a name, number, date, amount or case fact is unclear or garbled.
- "reply" restates the name, the need and every detail you heard so the user can check them. Do not ask a question at the end and do not add anything the user did not say.`

const OCCUPATIONS = ['farmer', 'vendor', 'artisan', 'labourer', 'student']
const CATEGORIES = ['SC', 'ST', 'OBC', 'EWS', 'General']
const PLACES = ['meseva', 'police', 'office', 'court', 'lawyer', 'aadhaar']
const DOCUMENTS = ['aadhaar', 'pan', 'residence']

function sanitiseSlots(raw: unknown): Slots {
  if (!raw || typeof raw !== 'object') return {}
  const input = raw as Record<string, unknown>
  const slots: Slots = {}
  const integer = (value: unknown, min: number, max: number) => {
    const number = typeof value === 'string' ? Number(value.replace(/[,₹\s]/g, '')) : value
    return typeof number === 'number' && Number.isFinite(number) && number >= min && number <= max
      ? Math.round(number)
      : undefined
  }
  const text = (value: unknown, max: number) =>
    typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : undefined
  const oneOf = <T extends string>(value: unknown, allowed: string[]) =>
    typeof value === 'string' && allowed.includes(value) ? (value as T) : undefined

  slots.age = integer(input.age, 1, 120)
  slots.income = integer(input.income, 0, 100_000_000)
  slots.members = integer(input.members, 1, 30)
  slots.state = text(input.state, 40)
  slots.purpose = text(input.purpose, 80)
  slots.month = text(input.month, 20)
  slots.text = text(input.text, 1500)
  slots.category = oneOf(input.category, CATEGORIES)
  slots.gender = oneOf(input.gender, ['female', 'male'])
  slots.occupation = oneOf(input.occupation, OCCUPATIONS)
  slots.cardType = oneOf(input.cardType, ['AAY', 'PHH'])
  slots.document = oneOf(input.document, DOCUMENTS)
  slots.placeType = oneOf(input.placeType, PLACES)
  if (input.disability === true) slots.disability = true
  if (input.widow === true) slots.widow = true
  if (input.rural === true) slots.rural = true

  for (const key of Object.keys(slots) as (keyof Slots)[]) {
    if (slots[key] === undefined) delete slots[key]
  }
  return slots
}

export async function understand(
  utterance: string,
  context: Context,
  keys: Keys,
): Promise<{ understanding: Understanding; attempts: Attempt[] }> {
  const local = understandLocally(utterance, context)
  let draft: Draft = local
  let source = 'rules'
  let modelReply: string | undefined
  let attempts: Attempt[] = []

  if (local.intent !== 'out_of_scope') {
    const result = await chat<Record<string, unknown>>(
      [
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content: JSON.stringify({
            utterance,
            current_section: context.section,
            known_name: context.name ?? null,
            current_language: context.languageId,
          }),
        },
      ],
      keys,
      { json: true },
    )
    attempts = result.attempts

    if (result.value && result.provider) {
      const model = result.value
      const modelSlots = sanitiseSlots(model.slots)
      const modelIntent =
        isSectionId(model.intent) || model.intent === 'out_of_scope' ? model.intent : 'unknown'
      const languageId =
        typeof model.language === 'string' && LANGUAGES.some((language) => language.id === model.language)
          ? model.language
          : local.languageId

      // The model and the rules disagreeing on a number is exactly the "misheard" case.
      const disagreement = (['age', 'income', 'members'] as const).some(
        (key) => local.slots[key] !== undefined && modelSlots[key] !== undefined && local.slots[key] !== modelSlots[key],
      )
      const modelConfidence = typeof model.confidence === 'number' ? model.confidence : 0.7

      draft = {
        intent: modelIntent === 'unknown' ? local.intent : modelIntent,
        name: typeof model.name === 'string' && model.name.trim() ? model.name.trim().slice(0, 60) : local.name,
        languageId,
        languageChanged: languageId !== context.languageId,
        detectedLanguages: Array.isArray(model.detected_languages)
          ? model.detected_languages.filter((item): item is string => typeof item === 'string').slice(0, 4)
          : local.detectedLanguages,
        slots: { ...local.slots, ...modelSlots },
        confidence: Math.max(0.1, Math.min(0.97, disagreement ? Math.min(modelConfidence, 0.6) : modelConfidence)),
      }
      source = result.provider
      if (typeof model.reply === 'string' && model.reply.trim() && !disagreement) {
        modelReply = model.reply.trim().slice(0, 700)
      }
    }
  }

  const language = languageById(draft.languageId)
  const nothingHeard = draft.intent === 'unknown' && !draft.name && Object.keys(draft.slots).length === 0
  const template =
    draft.intent === 'out_of_scope' ? BOUNDARY : nothingHeard ? NOT_UNDERSTOOD : readBack(draft)
  const localized = await localize(template, draft.languageId, keys)
  const useModelReply = modelReply && draft.intent !== 'out_of_scope' && !nothingHeard

  return {
    understanding: {
      ...draft,
      critical: criticalDetails(draft),
      reply: useModelReply ? modelReply! : localized.text,
      speech: useModelReply && language.voiceReadsNative ? modelReply! : localized.speech,
      replyEnglish: template.en,
      source,
    },
    attempts,
  }
}
