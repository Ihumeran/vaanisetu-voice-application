'use client'

import { useMemo, useState } from 'react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Choice, Field, Panel } from '@/components/vaani/ui'
import { CivicTitle, SafeNote, StatusTag } from './shared'
import { matchSchemes, PROOFS, type ProofId } from '@/lib/data/schemes'

export function SchemesView() {
  const { engine, state, l } = useVaani()
  const [age, setAge] = useState(state.slots.age?.toString() ?? '')
  const [income, setIncome] = useState(state.slots.income?.toString() ?? '')
  const [category, setCategory] = useState(state.slots.category ?? '')
  const [occupation, setOccupation] = useState(state.slots.occupation ?? '')
  const matches = useMemo(() => matchSchemes({ ...state.slots, age: age ? Number(age) : undefined, income: income ? Number(income) : undefined, category: category as never || undefined, occupation: occupation as never || undefined }), [age, category, income, occupation, state.slots])
  const relevant = matches.filter((match) => match.status !== 'no')
  const save = () => engine.patchSlots({ age: age ? Number(age) : undefined, income: income ? Number(income) : undefined, category: (category || undefined) as never, occupation: (occupation || undefined) as never })
  const proofs = state.data.have
  function toggleProof(id: ProofId) {
    engine.patchData({ have: proofs.includes(id) ? proofs.filter((proof) => proof !== id) : [...proofs, id] })
  }
  return (
    <div className="grid gap-4">
      <Panel className="grid gap-4"><CivicTitle>{l({ en: 'Find schemes that may fit your situation', hi: 'अपनी जानकारी से मिलती योजनाएँ खोजिए' })}</CivicTitle><div className="grid gap-3 sm:grid-cols-2"><Field label={l({ en: 'Age', hi: 'उम्र' })} type="number" min="0" max="120" value={age} onChange={(event) => setAge(event.target.value)} /><Field label={l({ en: 'Yearly family income (₹)', hi: 'परिवार की सालाना आय (₹)' })} type="number" min="0" value={income} onChange={(event) => setIncome(event.target.value)} /></div><fieldset className="grid gap-2"><legend className="text-base font-medium">{l({ en: 'Category', hi: 'वर्ग' })}</legend><div className="flex flex-wrap gap-2">{['SC', 'ST', 'OBC', 'EWS', 'General'].map((item) => <Choice key={item} selected={category === item} onClick={() => setCategory(category === item ? '' : item as never)}>{item}</Choice>)}</div></fieldset><fieldset className="grid gap-2"><legend className="text-base font-medium">{l({ en: 'Your work', hi: 'आपका काम' })}</legend><div className="flex flex-wrap gap-2">{[['farmer','Farmer','किसान'],['vendor','Street vendor','रेहड़ी-पटरी'],['artisan','Artisan','कारीगर'],['labourer','Worker','मज़दूर'],['student','Student','छात्र']].map(([value,en,hi]) => <Choice key={value} selected={occupation === value} onClick={() => setOccupation(occupation === value ? '' : value as never)}>{l({ en, hi })}</Choice>)}</div></fieldset><BigButton tone="blue" onClick={save}>{l({ en: 'Save my answers', hi: 'मेरे जवाब सहेजिए' })}</BigButton></Panel>
      <Panel className="grid gap-3"><CivicTitle>{l({ en: 'Documents you already have', hi: 'आपके पास मौजूद कागज़' })}</CivicTitle><div className="flex flex-wrap gap-2">{(Object.keys(PROOFS) as ProofId[]).map((id) => <Choice key={id} selected={proofs.includes(id)} onClick={() => toggleProof(id)}>{proofs.includes(id) ? '✓ ' : ''}{l(PROOFS[id])}</Choice>)}</div></Panel>
      <section className="grid gap-3" aria-label={l({ en: 'Possible scheme matches', hi: 'संभावित योजना मेल' })}><CivicTitle>{l({ en: 'Possible matches', hi: 'संभावित मेल' })}</CivicTitle>{relevant.length ? relevant.map(({ scheme, status, missing }) => <Panel key={scheme.id} className="grid gap-2"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-semibold">{l(scheme.name)}</h3><StatusTag tone={status === 'eligible' ? 'green' : 'amber'}>{l(status === 'eligible' ? { en: 'May qualify', hi: 'पात्र हो सकते हैं' } : { en: 'More details needed', hi: 'और जानकारी चाहिए' })}</StatusTag></div><p className="text-sm text-muted-foreground">{l(scheme.who)}</p><p className="font-medium">{l(scheme.benefit)}</p>{missing.length > 0 && <p className="text-sm">{l({ en: 'Please share', hi: 'कृपया बताइए' })}: {missing.join(', ')}</p>}<p className="text-sm text-civic">{l({ en: 'Documents', hi: 'ज़रूरी कागज़' })}: {scheme.proofs.map((proof) => l(PROOFS[proof])).join(' · ')}</p>{scheme.helpline && <a className="min-h-11 self-start rounded-lg border px-3 py-2 text-sm font-semibold" href={`tel:${scheme.helpline}`}>{l({ en: 'Call', hi: 'फ़ोन करें' })} {scheme.helpline}</a>}</Panel>) : <Panel><p>{l({ en: 'Add a few details above to see likely matches.', hi: 'संभावित मेल देखने के लिए ऊपर थोड़ी जानकारी भरिए।' })}</p></Panel>}</section>
      <SafeNote>{l({ en: 'These are indicative matches, not an eligibility decision. Rules vary by state and the department makes the final decision. Do not enter Aadhaar or bank numbers here.', hi: 'ये केवल शुरुआती मिलान हैं, पात्रता का फ़ैसला नहीं। नियम राज्य के अनुसार बदलते हैं और अंतिम फ़ैसला विभाग करता है। यहाँ आधार या बैंक नंबर न भरें।' })}</SafeNote>
    </div>
  )
}
