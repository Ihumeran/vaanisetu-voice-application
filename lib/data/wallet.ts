import type { Bilingual, Slots } from '@/lib/types'

export interface WalletCard {
  id: string
  title: Bilingual
  number: string
  /** Days until expiry; negative when already expired; absent when the card does not expire. */
  validInDays?: number
  tone: 'saffron' | 'green' | 'blue'
  sample: boolean
}

export const SAMPLE_CARDS: WalletCard[] = [
  { id: 'aadhaar', title: { en: 'Aadhaar', hi: 'आधार' }, number: '4821 7390 2256', tone: 'saffron', sample: true },
  { id: 'ration', title: { en: 'Ration card', hi: 'राशन कार्ड' }, number: 'WAP 0461 0072 915', tone: 'green', sample: true },
  { id: 'pan', title: { en: 'PAN card', hi: 'पैन कार्ड' }, number: 'CKXPR 4410 L', tone: 'blue', sample: true },
  { id: 'voter', title: { en: 'Voter ID', hi: 'मतदाता पहचान पत्र' }, number: 'ZTR 2208 461', tone: 'blue', sample: true },
  { id: 'licence', title: { en: 'Driving licence', hi: 'ड्राइविंग लाइसेंस' }, number: 'TS09 2016 0048812', validInDays: 38, tone: 'saffron', sample: true },
  { id: 'income', title: { en: 'Income certificate', hi: 'आय प्रमाण पत्र' }, number: 'IC 0325 77418', validInDays: -12, tone: 'green', sample: true },
]

const VISIBLE = 4
const EXPIRING_WITHIN_DAYS = 60

/** Hides every letter and digit except the last four. */
export function maskNumber(number: string) {
  const total = [...number].filter((char) => /[a-z0-9]/i.test(char)).length
  let seen = 0
  return [...number]
    .map((char) => {
      if (!/[a-z0-9]/i.test(char)) return char
      seen += 1
      return seen > total - VISIBLE ? char : '•'
    })
    .join('')
}

export type CardStatus = 'valid' | 'expiring' | 'expired'

export function cardStatus(card: WalletCard): CardStatus {
  if (card.validInDays === undefined) return 'valid'
  if (card.validInDays < 0) return 'expired'
  return card.validInDays <= EXPIRING_WITHIN_DAYS ? 'expiring' : 'valid'
}

/** Which saved card a spoken request such as "show my ration card" refers to. */
export function cardForRequest(slots: Slots, cards: WalletCard[]): string | null {
  const wanted =
    slots.purpose === 'Ration card'
      ? 'ration'
      : slots.purpose === 'Income certificate'
        ? 'income'
        : slots.document === 'aadhaar' || slots.document === 'pan'
          ? slots.document
          : null
  return wanted && cards.some((card) => card.id === wanted) ? wanted : null
}

export function expiryText(card: WalletCard): Bilingual | null {
  if (card.validInDays === undefined) return null
  if (card.validInDays < 0) {
    const days = Math.abs(card.validInDays)
    return { en: `Expired ${days} days ago`, hi: `${days} दिन पहले समाप्त हो गया` }
  }
  return { en: `Valid for ${card.validInDays} more days`, hi: `${card.validInDays} दिन और मान्य` }
}
