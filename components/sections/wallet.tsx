'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Panel, StatusTag } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { cardStatus, expiryText, maskNumber, type WalletCard } from '@/lib/data/wallet'

export function WalletView() {
  const { engine, state, l } = useVaani()
  const { cards, shownCard, unmasked } = state.data
  function show(card: WalletCard) {
    engine.patchData({ shownCard: shownCard === card.id ? null : card.id, unmasked: false })
    if (shownCard !== card.id) void engine.confirmAction({ en: `Show your ${card.title.en} card to the official?`, hi: `क्या अधिकारी को आपका ${card.title.hi} दिखाऊँ?` }, [{ label: { en: 'Card', hi: 'कार्ड' }, value: l(card.title) }], () => engine.patchData({ shownCard: card.id, unmasked: false }))
  }
  return <div className="grid gap-4"><Panel className="grid gap-3"><CivicTitle>{l({ en: 'Your sample document wallet', hi: 'आपका नमूना दस्तावेज़ बटुआ' })}</CivicTitle><p className="text-sm leading-relaxed text-muted-foreground">{l({ en: 'Choose a card to prepare it for an official. Numbers stay masked by default.', hi: 'अधिकारी को दिखाने के लिए कार्ड चुनिए। नंबर अपने आप छिपे रहते हैं।' })}</p><div className="grid gap-3 sm:grid-cols-2">{cards.map((card) => {const status = cardStatus(card); const isShown = shownCard === card.id; return <article key={card.id} className={`rounded-2xl border-2 p-4 ${card.tone === 'saffron' ? 'border-saffron/50 bg-saffron/5' : card.tone === 'green' ? 'border-safe/40 bg-safe/5' : 'border-civic/30 bg-civic/5'}`}><div className="flex items-start justify-between gap-2"><h3 className="text-lg font-bold">{l(card.title)}</h3><StatusTag tone={status === 'valid' ? 'green' : status === 'expiring' ? 'amber' : 'crimson'}>{l(status === 'valid' ? { en: 'No expiry shown', hi: 'समाप्ति नहीं दिखी' } : expiryText(card)!)}</StatusTag></div><p className="my-4 font-mono text-xl tracking-widest" aria-label={l({ en: 'Card number', hi: 'कार्ड नंबर' })}>{unmasked && isShown ? card.number : maskNumber(card.number)}</p><BigButton tone={isShown ? 'blue' : 'plain'} className="w-full" onClick={() => show(card)}>{isShown ? l({ en: 'Hide card', hi: 'कार्ड छिपाएँ' }) : l({ en: 'Prepare to show', hi: 'दिखाने के लिए खोलें' })}</BigButton>{isShown && <button type="button" className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold" onClick={() => engine.patchData({ unmasked: !unmasked })}>{unmasked ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}{l(unmasked ? { en: 'Mask number again', hi: 'नंबर फिर छिपाएँ' } : { en: 'Reveal for this screen only', hi: 'सिर्फ़ इस स्क्रीन पर दिखाएँ' })}</button>}</article>})}</div></Panel><SafeNote>{l({ en: 'All cards are fictional sample records. No real ID numbers are stored. Never show an unmasked card on a shared screen; cover it again after the official checks it.', hi: 'सभी कार्ड काल्पनिक नमूना हैं। कोई असली पहचान नंबर सहेजा नहीं गया। साझा स्क्रीन पर पूरा नंबर न दिखाएँ; जाँच के बाद फिर छिपा दें।' })}</SafeNote></div>
}
