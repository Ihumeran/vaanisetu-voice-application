import { listEn, listHi } from '@/lib/data/schemes'
import type { Bilingual, Slots } from '@/lib/types'

export type CardType = NonNullable<Slots['cardType']>

export const CARD_TYPES: Record<CardType, Bilingual> = {
  PHH: { en: 'Priority household card', hi: 'प्राथमिकता परिवार कार्ड' },
  AAY: { en: 'Antyodaya card', hi: 'अंत्योदय कार्ड' },
}

export interface RationItem {
  id: string
  name: Bilingual
  kg: number
}

const RICE: Bilingual = { en: 'Rice', hi: 'चावल' }
const WHEAT: Bilingual = { en: 'Wheat', hi: 'गेहूँ' }
const SUGAR: Bilingual = { en: 'Sugar', hi: 'चीनी' }

// National Food Security Act: 5 kg of grain per person a month on a priority card,
// 35 kg per family on an Antyodaya card. The rice/wheat split differs by state.
export function entitlement(cardType: CardType, members: number): RationItem[] {
  if (cardType === 'AAY') {
    return [
      { id: 'rice', name: RICE, kg: 20 },
      { id: 'wheat', name: WHEAT, kg: 15 },
      { id: 'sugar', name: SUGAR, kg: 1 },
    ]
  }
  return [
    { id: 'rice', name: RICE, kg: 3 * members },
    { id: 'wheat', name: WHEAT, kg: 2 * members },
  ]
}

export const ISSUES: { id: string; label: Bilingual }[] = [
  { id: 'short', label: { en: 'Less quantity given', hi: 'कम मात्रा दी गई' } },
  { id: 'quality', label: { en: 'Poor quality grain', hi: 'खराब अनाज' } },
  { id: 'closed', label: { en: 'Shop was closed', hi: 'दुकान बंद थी' } },
  { id: 'overcharge', label: { en: 'Asked for extra money', hi: 'ज़्यादा पैसे माँगे' } },
  { id: 'rude', label: { en: 'Bad behaviour', hi: 'बुरा व्यवहार' } },
]

export interface Complaint {
  id: string
  issue: string
  note: string
  photo?: string
  createdAt: number
}

export function newComplaintId() {
  return `RC-${Math.floor(100000 + Math.random() * 900000)}`
}

const COMPLAINT_WORDS = /complain|shikayat|shikaayat|kam mila|kam diya|kharab|शिकायत|कम मिला|कम दिया|खराब/i

export const wantsComplaint = (utterance: string) => COMPLAINT_WORDS.test(utterance)

export function issueFromSpeech(utterance: string) {
  if (/kharab|खराब|quality|sada|सड़ा/i.test(utterance)) return 'quality'
  if (/band|बंद|closed/i.test(utterance)) return 'closed'
  if (/zyada paise|extra money|ज़्यादा पैसे|rishwat|रिश्वत/i.test(utterance)) return 'overcharge'
  return 'short'
}

export function rationSummary(slots: Slots, complaint: boolean): { message: Bilingual; ask: boolean } {
  if (!slots.members && slots.cardType !== 'AAY') {
    return {
      ask: true,
      message: complaint
        ? {
            en: 'I have opened the complaint form. First tell me how many people are in your family, so I can check what you should get.',
            hi: 'मैंने शिकायत फ़ॉर्म खोल दिया है। पहले बताइए परिवार में कितने लोग हैं, ताकि मैं जाँच सकूँ आपको कितना मिलना चाहिए।',
          }
        : {
            en: 'Tell me how many people are in your family, and your card type if you know it.',
            hi: 'बताइए परिवार में कितने लोग हैं, और पता हो तो कार्ड का प्रकार भी।',
          },
    }
  }
  const cardType = slots.cardType ?? 'PHH'
  const items = entitlement(cardType, slots.members ?? 1)
  const en = [
    `On a ${CARD_TYPES[cardType].en}${cardType === 'PHH' ? ` with ${slots.members} people` : ''}, each month you should get ${listEn(items.map((item) => `${item.kg} kilos of ${item.name.en.toLowerCase()}`))}.`,
  ]
  const hi = [
    `${CARD_TYPES[cardType].hi} पर${cardType === 'PHH' ? ` ${slots.members} लोगों के लिए` : ''} हर महीने आपको ${listHi(items.map((item) => `${item.kg} किलो ${item.name.hi}`))} मिलना चाहिए।`,
  ]
  if (!slots.cardType) {
    en.push('I used the priority card rule. Tell me if you have an Antyodaya card.')
    hi.push('मैंने प्राथमिकता कार्ड का नियम लगाया है। अगर आपका अंत्योदय कार्ड है तो बताइए।')
  }
  if (complaint) {
    en.push('The complaint form is open. Add a photo and confirm.')
    hi.push('शिकायत फ़ॉर्म खुला है। फ़ोटो जोड़िए और पुष्टि कीजिए।')
  }
  return { ask: false, message: { en: en.join(' '), hi: hi.join(' ') } }
}
