'use client'

import { useState } from 'react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Choice, Panel, Row } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { GUIDES, NOTICES, OTP_NOTE, guideSpeech, type GuideId } from '@/lib/data/renewals'
import { PROOFS } from '@/lib/data/schemes'

export function RenewalsView() {
  const { engine, l } = useVaani()
  const [selected, setSelected] = useState<GuideId>('aadhaar')
  const guide = GUIDES[selected]
  return <div className="grid gap-4"><Panel className="grid gap-3"><CivicTitle>{l({ en: 'Choose what you need to update', hi: 'चुनिए आपको क्या अपडेट करना है' })}</CivicTitle><div className="flex flex-wrap gap-2">{(Object.keys(GUIDES) as GuideId[]).map((id) => <Choice key={id} selected={selected === id} onClick={() => setSelected(id)}>{l(GUIDES[id].title)}</Choice>)}</div><div className="rounded-xl bg-background p-4"><h3 className="text-lg font-semibold">{l(guide.title)}</h3><dl className="mt-2"><Row label={l({ en: 'Where', hi: 'कहाँ' })}>{l(guide.where)}</Row><Row label={l({ en: 'Typical fee', hi: 'लगभग शुल्क' })}>{l(guide.fee)}</Row><Row label={l({ en: 'Typical time', hi: 'लगभग समय' })}>{l(guide.time)}</Row><Row label={l({ en: 'Bring', hi: 'साथ ले जाएँ' })}>{guide.proofs.map((id) => l(PROOFS[id])).join(' · ')}</Row></dl></div><ol className="grid gap-2">{guide.steps.map((step, index) => <li key={step.en} className="flex gap-3 rounded-xl border bg-background p-3"><span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-civic/10 font-bold text-civic">{index + 1}</span><p className="text-sm leading-relaxed">{l(step)}</p></li>)}</ol><BigButton tone="blue" onClick={() => void engine.say(guideSpeech(guide))}>{l({ en: 'Read these steps aloud', hi: 'कदम बोलकर सुनिए' })}</BigButton></Panel><Panel className="grid gap-3"><CivicTitle>{l({ en: 'Public notices and deadlines', hi: 'सार्वजनिक सूचना और आख़िरी तारीख़' })}</CivicTitle>{NOTICES.map((notice) => <article key={notice.id} className="rounded-xl border bg-background p-3"><p className="font-semibold">{l(notice.title)}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{l(notice.body)}</p></article>)}</Panel><SafeNote>{l(OTP_NOTE)}</SafeNote></div>
}
