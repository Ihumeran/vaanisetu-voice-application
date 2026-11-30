'use client'

import { useState } from 'react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Field, Panel, Row, StatusTag } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { WORKS, newToken, tokenSpeech, waitMinutes, workById } from '@/lib/data/tokens'

export function TokensView() {
  const { engine, state, l } = useVaani()
  const [name, setName] = useState(state.name ?? '')
  const [workId, setWorkId] = useState(WORKS[0].id)
  const selected = workById(workId) ?? WORKS[0]
  const token = state.data.token
  function submit() {
    const cleanName = name.trim()
    if (!cleanName) return
    const next = newToken(cleanName, selected)
    void engine.confirmAction(tokenSpeech(next), [
      { label: { en: 'Name', hi: 'नाम' }, value: cleanName },
      { label: { en: 'Service', hi: 'काम' }, value: l(selected.title) },
      { label: { en: 'Fee', hi: 'शुल्क' }, value: selected.fee ? `₹${selected.fee}` : l({ en: 'Free', hi: 'मुफ़्त' }) },
    ], () => engine.patchData({ token: next }))
  }
  return (
    <div className="grid gap-4">
      {token && <Panel className="border-safe bg-safe/5"><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-muted-foreground">{l({ en: 'Your sample queue token', hi: 'आपका नमूना कतार टोकन' })}</p><p className="mt-1 text-4xl font-bold tracking-wider text-safe">{token.number}</p></div><StatusTag tone="green">{l({ en: 'Ready', hi: 'तैयार' })}</StatusTag></div><dl className="mt-3"><Row label={l({ en: 'Name', hi: 'नाम' })}>{token.name}</Row><Row label={l({ en: 'Service', hi: 'सेवा' })}>{l(workById(token.work)?.title ?? selected.title)}</Row><Row label={l({ en: 'Approximate wait', hi: 'लगभग इंतज़ार' })}>{waitMinutes(token)} {l({ en: 'minutes', hi: 'मिनट' })}</Row><Row label={l({ en: 'Counter', hi: 'काउंटर' })}>{workById(token.work)?.counter}</Row></dl></Panel>}
      <Panel className="grid gap-4"><CivicTitle>{l({ en: 'Fill the counter form by voice or touch', hi: 'बोलकर या छूकर काउंटर फ़ॉर्म भरिए' })}</CivicTitle><Field label={l({ en: 'Your name', hi: 'आपका नाम' })} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder={l({ en: 'Enter the name for your form', hi: 'फ़ॉर्म के लिए नाम लिखिए' })} /><fieldset className="grid gap-2"><legend className="mb-1 text-base font-medium">{l({ en: 'What do you need?', hi: 'आपको क्या चाहिए?' })}</legend><div className="grid gap-2 sm:grid-cols-2">{WORKS.map((work) => <button key={work.id} type="button" aria-pressed={work.id === workId} onClick={() => setWorkId(work.id)} className={`min-h-12 rounded-xl border-2 px-3 py-2 text-left text-sm font-medium ${work.id === workId ? 'border-civic bg-civic/10' : 'border-input hover:bg-background'}`}>{l(work.title)}</button>)}</div></fieldset><div className="rounded-xl bg-background p-3 text-sm text-muted-foreground">{l(selected.office)} · {l({ en: `Counter ${selected.counter} · ${selected.fee ? `about ₹${selected.fee}` : 'no fee'}`, hi: `काउंटर ${selected.counter} · ${selected.fee ? `लगभग ₹${selected.fee}` : 'कोई शुल्क नहीं'}` })}<br />{l({ en: 'Bring', hi: 'साथ लाएँ' })}: {selected.proofs.map((proof) => proof).join(', ')}</div><BigButton disabled={!name.trim()} onClick={submit}>{l({ en: 'Review and issue token', hi: 'जाँचकर टोकन लें' })}</BigButton></Panel>
      <SafeNote>{l({ en: 'Demo only: this sample token is not connected to a government queue and cannot reserve a real place.', hi: 'केवल प्रदर्शन: यह नमूना टोकन सरकारी कतार से जुड़ा नहीं है और असली जगह आरक्षित नहीं करता।' })}</SafeNote>
    </div>
  )
}
