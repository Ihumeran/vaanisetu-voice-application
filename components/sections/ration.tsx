'use client'

import { useRef } from 'react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Choice, Field, Panel, TextArea } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { CARD_TYPES, entitlement, ISSUES, newComplaintId } from '@/lib/data/ration'

export function RationView() {
  const { engine, state, l } = useVaani()
  const { slots } = state
  const cardType = slots.cardType ?? 'PHH'
  const members = slots.members ?? 4
  const inputRef = useRef<HTMLInputElement>(null)
  const items = entitlement(cardType, members)
  async function addPhoto(file?: File) {
    if (!file || !file.type.startsWith('image/')) return
    if (file.size > 5_000_000) { void engine.say({ en: 'Please choose a photo smaller than 5 MB.', hi: 'कृपया 5 एमबी से छोटी फ़ोटो चुनिए।' }, { tone: 'warn' }); return }
    const reader = new FileReader()
    reader.onload = () => engine.patchData({ photo: String(reader.result) })
    reader.readAsDataURL(file)
  }
  function submit() {
    const { issue, note, photo, complaints } = state.data
    const next = { id: newComplaintId(), issue, note: note.trim(), photo: photo ?? undefined, createdAt: Date.now() }
    void engine.confirmAction({ en: 'Save this sample ration complaint on this device?', hi: 'क्या यह नमूना राशन शिकायत इसी उपकरण पर सहेजूँ?' }, [{ label: { en: 'Issue', hi: 'समस्या' }, value: l(ISSUES.find((item) => item.id === issue)?.label ?? ISSUES[0].label) }, { label: { en: 'Photo attached', hi: 'फ़ोटो लगी' }, value: photo ? 'Yes' : 'No' }], () => engine.patchData({ complaints: [next, ...complaints], complaintOpen: false, note: '', photo: null }))
  }
  return <div className="grid gap-4"><Panel className="grid gap-4"><CivicTitle>{l({ en: 'Check your monthly ration entitlement', hi: 'अपने महीने के राशन का हक़ जाँचिए' })}</CivicTitle><fieldset className="grid gap-2"><legend className="text-base font-medium">{l({ en: 'Card type', hi: 'कार्ड का प्रकार' })}</legend><div className="flex flex-wrap gap-2">{(['PHH','AAY'] as const).map((type) => <Choice key={type} selected={cardType === type} onClick={() => engine.patchSlots({ cardType: type })}>{l(CARD_TYPES[type])}</Choice>)}</div></fieldset>{cardType === 'PHH' && <Field label={l({ en: 'People in your household', hi: 'परिवार में लोगों की संख्या' })} type="number" min="1" max="30" value={members} onChange={(event) => engine.patchSlots({ members: Math.min(30, Math.max(1, Number(event.target.value))) })} />}<div className="grid gap-2 sm:grid-cols-2">{items.map((item) => <div key={item.id} className="rounded-xl border bg-background p-4"><p className="text-sm text-muted-foreground">{l(item.name)}</p><p className="text-2xl font-bold">{item.kg} kg</p><p className="text-sm">{l({ en: 'per month', hi: 'हर महीने' })}</p></div>)}</div><p className="text-sm text-muted-foreground">{l({ en: 'The rice/wheat split can differ by state. Check your state ration shop notice.', hi: 'चावल और गेहूँ का बँटवारा राज्य के अनुसार अलग हो सकता है। अपनी राशन दुकान की सूचना जाँचें।' })}</p></Panel><Panel className="grid gap-3"><div className="flex items-center justify-between gap-3"><CivicTitle>{l({ en: 'Report a problem', hi: 'समस्या की शिकायत करें' })}</CivicTitle><button type="button" aria-expanded={state.data.complaintOpen} onClick={() => engine.patchData({ complaintOpen: !state.data.complaintOpen })} className="min-h-11 rounded-lg border px-3 font-semibold">{state.data.complaintOpen ? l({ en: 'Close', hi: 'बंद करें' }) : l({ en: 'Open form', hi: 'फ़ॉर्म खोलें' })}</button></div>{state.data.complaintOpen && <div className="grid gap-3"><fieldset className="grid gap-2"><legend className="text-base font-medium">{l({ en: 'What happened?', hi: 'क्या हुआ?' })}</legend><div className="flex flex-wrap gap-2">{ISSUES.map((item) => <Choice key={item.id} selected={state.data.issue === item.id} onClick={() => engine.patchData({ issue: item.id })}>{l(item.label)}</Choice>)}</div></fieldset><TextArea label={l({ en: 'Add a short note (optional)', hi: 'छोटी जानकारी जोड़ें (वैकल्पिक)' })} value={state.data.note} onChange={(event) => engine.patchData({ note: event.target.value.slice(0, 500) })} maxLength={500} /><input ref={inputRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(event) => void addPhoto(event.target.files?.[0])} /><BigButton tone="plain" onClick={() => inputRef.current?.click()}>{l({ en: state.data.photo ? 'Replace photo' : 'Add a photo', hi: state.data.photo ? 'फ़ोटो बदलें' : 'फ़ोटो जोड़ें' })}</BigButton>{state.data.photo && <img src={state.data.photo} alt={l({ en: 'Photo evidence attached to this complaint', hi: 'शिकायत के साथ लगी फ़ोटो' })} className="max-h-56 rounded-xl object-contain" />}<BigButton tone="crimson" onClick={submit}>{l({ en: 'Review and save complaint', hi: 'जाँचकर शिकायत सहेजें' })}</BigButton></div>}{state.data.complaints.map((complaint) => <article key={complaint.id} className="rounded-xl border bg-background p-3"><p className="font-semibold">{complaint.id} · {l(ISSUES.find((item) => item.id === complaint.issue)?.label ?? ISSUES[0].label)}</p>{complaint.note && <p className="mt-1 text-sm">{complaint.note}</p>}</article>)}</Panel><SafeNote>{l({ en: 'This demo does not submit to a government department. Avoid including full ID numbers or other sensitive details in your note.', hi: 'यह प्रदर्शन सरकारी विभाग को शिकायत नहीं भेजता। अपनी जानकारी में पूरा पहचान नंबर या अन्य निजी विवरण न लिखें।' })}</SafeNote></div>
}
