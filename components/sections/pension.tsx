'use client'

import { useMemo, useState } from 'react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Panel, Row, Tag } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { ledger, unpaid, total } from '@/lib/data/pension'

export function PensionView() {
  const { engine, l, state } = useVaani()
  const [now] = useState(() => new Date())
  const credits = useMemo(() => ledger(now), [now])
  const bills = state.data.bills
  const open = unpaid(bills)
  function markPaid(id: string) {
    const bill = bills.find((item) => item.id === id)
    if (!bill || bill.paid) return
    void engine.confirmAction({ en: `Mark ${bill.name.en} as paid in this sample ledger?`, hi: `क्या नमूना बही में ${bill.name.hi} को भरा हुआ दिखाऊँ?` }, [{ label: { en: 'Amount', hi: 'रकम' }, value: `₹${bill.amount}` }], () => engine.patchData({ bills: bills.map((item) => item.id === id ? { ...item, paid: true } : item) }))
  }
  return <div className="grid gap-4"><Panel className="grid gap-3"><div className="flex flex-wrap items-center justify-between gap-2"><CivicTitle>{l({ en: 'Pension passbook', hi: 'पेंशन पासबुक' })}</CivicTitle><Tag tone="muted">{l({ en: 'Sample ledger', hi: 'नमूना बही' })}</Tag></div><p className="text-sm text-muted-foreground">{l({ en: 'Monthly amount in this sample: ₹3,000. Check your bank passbook for the official record.', hi: 'इस नमूने में महीने की रकम: ₹3,000। सरकारी रिकॉर्ड के लिए बैंक पासबुक जाँचें।' })}</p>{credits.map((credit, index) => <div key={`${credit.year}-${credit.month}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3"><div><p className="font-semibold">{l(credit.label)} {credit.year}</p><p className="text-sm text-muted-foreground">{credit.amount ? `₹${credit.amount}` : '—'}</p></div><Tag tone={credit.status === 'credited' ? 'green' : credit.status === 'missed' ? 'crimson' : 'amber'}>{l(credit.status === 'credited' ? { en: 'Credited', hi: 'जमा हुई' } : credit.status === 'missed' ? { en: 'Check with bank', hi: 'बैंक से जाँचें' } : { en: 'Not due yet', hi: 'अभी तारीख़ नहीं आई' })}</Tag>{credit.status === 'missed' && index < 3 && <p className="w-full text-sm">{l({ en: 'Take your passbook to the bank or pension office. Never pay an agent to release a pension.', hi: 'पासबुक लेकर बैंक या पेंशन दफ़्तर जाएँ। पेंशन दिलाने के नाम पर किसी एजेंट को पैसे न दें।' })}</p>}</div>)}</Panel><Panel className="grid gap-3"><div className="flex flex-wrap items-center justify-between gap-2"><CivicTitle>{l({ en: 'Household bills', hi: 'घर के बिल' })}</CivicTitle><Tag tone={open.length ? 'amber' : 'green'}>{l({ en: `${open.length} unpaid · ₹${total(open)}`, hi: `${open.length} बाकी · ₹${total(open)}` })}</Tag></div>{bills.map((bill) => <div key={bill.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-3"><div><p className="font-semibold">{l(bill.name)}</p><p className="text-sm text-muted-foreground">₹{bill.amount} · {l(bill.paid ? { en: 'Paid', hi: 'भरा हुआ' } : bill.dueInDays === 0 ? { en: 'Due today', hi: 'आज आख़िरी दिन' } : { en: `Due in ${bill.dueInDays} days`, hi: `${bill.dueInDays} दिन में भरें` })}</p></div>{bill.paid ? <Tag tone="green">{l({ en: 'Paid', hi: 'भरा हुआ' })}</Tag> : <button type="button" onClick={() => markPaid(bill.id)} className="min-h-11 rounded-lg border px-3 text-sm font-semibold">{l({ en: 'Mark paid', hi: 'भरा हुआ दिखाएँ' })}</button>}</div>)}<p className="text-xs text-muted-foreground">{l({ en: 'Marking paid only updates this demo. It does not pay a bill or connect to your bank.', hi: 'भरा हुआ दिखाने से केवल यह नमूना बदलेगा। बिल का भुगतान नहीं होगा और बैंक से संपर्क नहीं होगा।' })}</p></Panel><SafeNote>{l({ en: 'No bank connection is active. Do not share your account number, PIN or OTP. Pension entries and bills are sample data.', hi: 'बैंक से कोई संपर्क नहीं है। खाता नंबर, पिन या ओटीपी न बताएँ। पेंशन और बिल नमूना जानकारी हैं।' })}</SafeNote></div>
}
