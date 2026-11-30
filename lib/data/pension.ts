import { listEn, listHi } from '@/lib/data/schemes'
import type { Bilingual } from '@/lib/types'

export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']

export const PENSION_AMOUNT = 3000
const CREDIT_DAY = 5
const MONTHS_SHOWN = 6
/** In the sample passbook the pension of two months ago never arrived. */
const MISSED_MONTHS_AGO = 2

export type CreditStatus = 'credited' | 'missed' | 'pending'

export interface Credit {
  month: number
  year: number
  label: Bilingual
  status: CreditStatus
  amount: number
}

/** Sample passbook: the last six months, newest first. */
export function ledger(now: Date): Credit[] {
  return Array.from({ length: MONTHS_SHOWN }, (_, ago) => {
    const date = new Date(now.getFullYear(), now.getMonth() - ago, 1)
    const month = date.getMonth()
    const status: CreditStatus =
      ago === MISSED_MONTHS_AGO ? 'missed' : ago === 0 && now.getDate() < CREDIT_DAY ? 'pending' : 'credited'
    return {
      month,
      year: date.getFullYear(),
      label: { en: MONTHS_EN[month], hi: MONTHS_HI[month] },
      status,
      amount: status === 'credited' ? PENSION_AMOUNT : 0,
    }
  })
}

export interface Bill {
  id: string
  name: Bilingual
  amount: number
  dueInDays: number
  paid: boolean
}

export const SAMPLE_BILLS: Bill[] = [
  { id: 'electricity', name: { en: 'Electricity bill', hi: 'बिजली का बिल' }, amount: 640, dueInDays: 6, paid: false },
  { id: 'gas', name: { en: 'Gas cylinder', hi: 'गैस सिलेंडर' }, amount: 903, dueInDays: 0, paid: true },
  { id: 'mobile', name: { en: 'Mobile recharge', hi: 'मोबाइल रिचार्ज' }, amount: 239, dueInDays: 12, paid: false },
]

export const unpaid = (bills: Bill[]) => bills.filter((bill) => !bill.paid)
export const total = (bills: Bill[]) => bills.reduce((sum, bill) => sum + bill.amount, 0)

const STATUS_TEXT: Record<CreditStatus, (month: Bilingual) => Bilingual> = {
  credited: (month) => ({
    en: `Yes. Your ${month.en} pension of ${PENSION_AMOUNT} rupees has come.`,
    hi: `हाँ। आपकी ${month.hi} की ${PENSION_AMOUNT} रुपये की पेंशन आ गई है।`,
  }),
  pending: (month) => ({
    en: `Your ${month.en} pension has not come yet. It usually comes by the ${CREDIT_DAY}th.`,
    hi: `आपकी ${month.hi} की पेंशन अभी नहीं आई है। यह आम तौर पर ${CREDIT_DAY} तारीख़ तक आती है।`,
  }),
  missed: (month) => ({
    en: `No. Your ${month.en} pension did not come. Take your passbook to the bank or pension office and ask about it.`,
    hi: `नहीं। आपकी ${month.hi} की पेंशन नहीं आई। पासबुक लेकर बैंक या पेंशन दफ़्तर जाइए और इसके बारे में पूछिए।`,
  }),
}

export function pensionSummary(month: string | undefined, now: Date, bills: Bill[]): Bilingual {
  const credits = ledger(now)
  const asked =
    month === 'previous' ? credits[1] : credits.find((credit) => credit.label.en === month) ?? credits[0]
  const answer = STATUS_TEXT[asked.status](asked.label)

  const missed = credits.filter((credit) => credit.status === 'missed' && credit !== asked)
  const due = unpaid(bills)
  const en = [answer.en]
  const hi = [answer.hi]
  if (missed.length) {
    en.push(`Also, ${listEn(missed.map((credit) => credit.label.en))} was missed.`)
    hi.push(`साथ ही, ${listHi(missed.map((credit) => credit.label.hi))} की पेंशन नहीं आई थी।`)
  }
  if (due.length) {
    en.push(`You have ${due.length} unpaid ${due.length === 1 ? 'bill' : 'bills'}, ${total(due)} rupees in all.`)
    hi.push(`आपके ${due.length} बिल बाकी हैं, कुल ${total(due)} रुपये।`)
  }
  return { en: en.join(' '), hi: hi.join(' ') }
}
