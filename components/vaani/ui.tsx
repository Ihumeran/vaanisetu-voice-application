'use client'

import { Volume2, X } from 'lucide-react'
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'

import { useVaani } from '@/components/vaani/provider'
import type { Bilingual } from '@/lib/types'
import { cn } from '@/lib/utils'

export type ButtonTone = 'primary' | 'green' | 'blue' | 'crimson' | 'amber' | 'plain'

const BUTTON_TONES: Record<ButtonTone, string> = {
  primary: 'bg-marigold text-foreground hover:bg-saffron hover:text-white',
  green: 'bg-safe text-white hover:bg-safe/90',
  blue: 'bg-civic text-white hover:bg-civic/90',
  crimson: 'bg-alert text-white hover:bg-alert/90',
  amber: 'border-2 border-warn bg-warn/15 text-foreground hover:bg-warn/25',
  plain: 'border-2 border-input bg-background text-foreground hover:bg-card',
}

export function BigButton({ tone = 'primary', className, type = 'button', ...props }: ComponentProps<'button'> & { tone?: ButtonTone }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-14 items-center justify-center gap-2 rounded-xl px-5 py-2 text-lg font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6 [&_svg]:shrink-0',
        BUTTON_TONES[tone],
        className,
      )}
      {...props}
    />
  )
}

/** A selectable option, such as a filter or a choice in a group. */
export function Choice({ selected, className, ...props }: ComponentProps<'button'> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2 text-base font-medium transition-colors [&_svg]:size-5 [&_svg]:shrink-0',
        selected ? 'border-foreground bg-foreground text-background' : 'border-input bg-background text-foreground hover:bg-card',
        className,
      )}
      {...props}
    />
  )
}

export type TagTone = 'green' | 'amber' | 'crimson' | 'blue' | 'saffron' | 'muted'

const TAG_TONES: Record<TagTone, string> = {
  green: 'bg-safe/15 text-safe',
  amber: 'bg-warn/25 text-foreground',
  crimson: 'bg-alert/10 text-alert',
  blue: 'bg-civic/10 text-civic',
  saffron: 'bg-saffron/15 text-foreground',
  muted: 'border bg-background text-muted-foreground',
}

export function Tag({ tone = 'muted', className, ...props }: ComponentProps<'span'> & { tone?: TagTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold [&_svg]:size-4 [&_svg]:shrink-0',
        TAG_TONES[tone],
        className,
      )}
      {...props}
    />
  )
}

export const StatusTag = Tag

export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('rounded-2xl border bg-card p-4 sm:p-5', className)} {...props} />
}

export function PanelTitle({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 className={cn('text-xl font-semibold text-balance', className)} {...props} />
}

/** Reads a label aloud in the user's language, for people who cannot read it. */
export function SpeakButton({ message, className }: { message: Bilingual; className?: string }) {
  const { engine, l } = useVaani()
  return (
    <button
      type="button"
      onClick={() => void engine.say(message)}
      aria-label={l({ en: 'Read aloud', hi: 'बोलकर सुनाइए' })}
      className={cn(
        'inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-input bg-background text-foreground transition-colors hover:bg-card',
        className,
      )}
    >
      <Volume2 className="size-6" aria-hidden="true" />
    </button>
  )
}

export function Field({ label, className, ...props }: ComponentProps<'input'> & { label: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <input
        id={id}
        className={cn('h-14 w-full rounded-xl border-2 border-input bg-background px-4 text-lg', className)}
        {...props}
      />
    </div>
  )
}

export function TextArea({ label, className, ...props }: ComponentProps<'textarea'> & { label: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        className={cn('w-full rounded-xl border-2 border-input bg-background px-4 py-3 text-lg leading-relaxed', className)}
        {...props}
      />
    </div>
  )
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-2.5 last:border-b-0">
      <dt className="text-base text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold">{children}</dd>
    </div>
  )
}

export function SampleNote({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
      className="m-auto max-h-[90dvh] w-[min(100vw-1.5rem,44rem)] overflow-hidden rounded-2xl border bg-background p-0 text-foreground backdrop:bg-foreground/50"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-12 items-center justify-center rounded-full hover:bg-card"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </header>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  )
}
