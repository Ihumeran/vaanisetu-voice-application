'use client'

import { ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

import { Panel, PanelTitle, Tag } from '@/components/vaani/ui'
import { useVaani } from '@/components/vaani/provider'
import type { Bilingual } from '@/lib/types'

export function CivicTitle({ children, eyebrow }: { children: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-col gap-1">
      {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.14em] text-saffron">{eyebrow}</p>}
      <PanelTitle>{children}</PanelTitle>
    </div>
  )
}

export function BilingualText({ value, className = '' }: { value: Bilingual; className?: string }) {
  const { l } = useVaani()
  return <span className={className}>{l(value)}</span>
}

export function SafeNote({ children }: { children: ReactNode }) {
  return (
    <Panel className="flex items-start gap-3 bg-background">
      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-safe" aria-hidden="true" />
      <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
    </Panel>
  )
}

export function StatusTag({ tone, children }: { tone: 'green' | 'amber' | 'crimson' | 'blue' | 'muted'; children: ReactNode }) {
  return <Tag tone={tone}>{children}</Tag>
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">{children}</p>
}

export function CardList({ children }: { children: ReactNode }) {
  return <div className="grid gap-3">{children}</div>
}
