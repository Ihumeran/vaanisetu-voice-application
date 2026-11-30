'use client'

import { ArrowLeft, MessageCircle } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { useVaani } from '@/components/vaani/provider'
import { SpeakButton } from '@/components/vaani/ui'
import { sectionById } from '@/lib/sections'
import type { SectionId } from '@/lib/types'

export function SectionFrame({ id, children }: { id: SectionId; children: ReactNode }) {
  const { engine, l } = useVaani()
  const section = sectionById(id)

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={() => void engine.openSection('home')}
        className="inline-flex min-h-12 items-center gap-2 self-start rounded-full border-2 border-input bg-background px-4 text-base font-semibold hover:bg-card"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        {l({ en: 'All services', hi: 'सभी सेवाएँ' })}
      </button>

      <header className="flex items-center gap-4">
        <span className="relative block size-20 shrink-0 overflow-hidden rounded-2xl border sm:size-24">
          <Image src={section.image} alt={section.alt} fill sizes="96px" className="object-cover" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-2xl leading-tight font-bold text-balance sm:text-3xl">{l(section.title)}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{l(section.ask)}</p>
        </div>
        <SpeakButton message={section.ask} />
      </header>

      <button
        type="button"
        onClick={() => void engine.submitText(section.sample)}
        className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-dashed border-input bg-background px-4 py-2 text-left text-base hover:bg-card"
      >
        <MessageCircle className="size-5 shrink-0 text-saffron" aria-hidden="true" />
        <span>
          <span className="font-semibold">{l({ en: 'Try saying', hi: 'ऐसे बोलिए' })}: </span>
          <span dir="auto">{section.sample}</span>
        </span>
      </button>

      {children}
    </div>
  )
}
