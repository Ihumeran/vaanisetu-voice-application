'use client'

import { useState } from 'react'
import { PhoneCall, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Choice, Panel, TextArea, Tag } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { analyse, SCAM_ADVICE, SCAM_HELPLINE, SCAM_SAMPLES } from '@/lib/data/scam'

export function ScamView() {
  const { engine, l } = useVaani()
  const [text, setText] = useState('')
  const [verdict, setVerdict] = useState<ReturnType<typeof analyse> | null>(null)
  function check() {
    if (!text.trim()) return
    const result = analyse(text.trim())
    setVerdict(result)
    void engine.say(result.message, { tone: result.level === 'danger' ? 'warn' : result.level === 'caution' ? 'warn' : 'safe' })
  }
  return <div className="grid gap-4"><Panel className="grid gap-3"><CivicTitle>{l({ en: 'Check a suspicious message', hi: 'शक वाले संदेश की जाँच करें' })}</CivicTitle><p className="text-sm text-muted-foreground">{l({ en: 'Paste the words from a call, SMS or email. Never paste an OTP, account number or private details.', hi: 'कॉल, एसएमएस या ईमेल के शब्द यहाँ लिखें। ओटीपी, खाता नंबर या निजी जानकारी कभी न लिखें।' })}</p><div className="grid gap-2">{SCAM_SAMPLES.map((sample, index) => <Choice key={index} selected={text === sample} className="justify-start text-left" onClick={() => { setText(sample); setVerdict(null) }}>{l({ en: `Try sample ${index + 1}`, hi: `नमूना ${index + 1} देखें` })}</Choice>)}</div><TextArea label={l({ en: 'Message or what the caller said', hi: 'संदेश या फ़ोन करने वाले की बात' })} rows={5} maxLength={1500} value={text} onChange={(event) => { setText(event.target.value); setVerdict(null) }} placeholder={l({ en: 'Paste or type the suspicious words here…', hi: 'शक वाली बात यहाँ लिखें…' })} /><BigButton tone="crimson" disabled={!text.trim()} onClick={check}><ShieldAlert aria-hidden="true" />{l({ en: 'Check for warning signs', hi: 'खतरे के संकेत जाँचें' })}</BigButton></Panel>{verdict && <Panel role="status" aria-live="polite" className={`grid gap-3 ${verdict.level === 'danger' ? 'border-alert' : verdict.level === 'caution' ? 'border-warn' : 'border-safe'}`}><div className="flex items-center gap-2">{verdict.level === 'clear' ? <ShieldCheck className="size-6 text-safe" /> : <ShieldAlert className="size-6 text-alert" />}<Tag tone={verdict.level === 'danger' ? 'crimson' : verdict.level === 'caution' ? 'amber' : 'green'}>{l(verdict.level === 'danger' ? { en: 'High risk', hi: 'ज़्यादा ख़तरा' } : verdict.level === 'caution' ? { en: 'Be careful', hi: 'सावधान रहें' } : { en: 'No common warning found', hi: 'आम संकेत नहीं मिले' })}</Tag></div><p className="leading-relaxed">{l(verdict.message)}</p>{verdict.signals.length > 0 && <ul className="grid gap-2">{verdict.signals.map((signal, index) => <li key={index} className="rounded-lg bg-background p-3 text-sm">• {l(signal)}</li>)}</ul>}<div className="grid gap-2">{SCAM_ADVICE.map((tip, index) => <p key={index} className="rounded-lg bg-background p-3 text-sm">{l(tip)}</p>)}</div><a href={`tel:${SCAM_HELPLINE}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-alert px-4 font-semibold text-white"><PhoneCall aria-hidden="true" />{l({ en: `Report financial fraud: ${SCAM_HELPLINE}`, hi: `वित्तीय ठगी बताएँ: ${SCAM_HELPLINE}` })}</a></Panel>}<SafeNote>{l({ en: 'This is a pattern-based guide, not a live call monitor or a guarantee. It does not record or upload calls. If money is stolen, call 1930 immediately; for immediate danger call 112.', hi: 'यह शब्दों के नमूनों पर आधारित मदद है, लाइव कॉल निगरानी या गारंटी नहीं। यह कॉल रिकॉर्ड या अपलोड नहीं करता। पैसे चोरी हों तो तुरंत 1930 और तुरंत ख़तरे में 112 पर फ़ोन करें।' })}</SafeNote></div>
}
