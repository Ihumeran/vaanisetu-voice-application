'use client'

import { createContext, use, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import useSWR from 'swr'

import { getJson, getOverrides, getServerOverrides, subscribeOverrides } from '@/lib/client/api'
import { createEngine, type Engine } from '@/lib/client/engine'
import {
  localText,
  retryTranslations,
  serverTranslationVersion,
  subscribeTranslations,
  translationVersion,
} from '@/lib/client/i18n'
import type { Bilingual, ProviderStatus } from '@/lib/types'

const EngineContext = createContext<Engine | null>(null)
const StatusContext = createContext<ProviderStatus | undefined>(undefined)

export function VaaniProvider({ children }: { children: ReactNode }) {
  const [engine] = useState(createEngine)
  const overrides = useSyncExternalStore(subscribeOverrides, getOverrides, getServerOverrides)
  const { data: status } = useSWR(['/api/status', overrides], () => getJson<ProviderStatus>('/api/status'), {
    revalidateOnFocus: false,
  })

  useEffect(() => {
    engine.setStatus(status ?? undefined)
    retryTranslations()
  }, [engine, status])

  return (
    <EngineContext value={engine}>
      <StatusContext value={status ?? undefined}>{children}</StatusContext>
    </EngineContext>
  )
}

export function useEngine() {
  const engine = use(EngineContext)
  if (!engine) throw new Error('useEngine must be used inside VaaniProvider')
  return engine
}

export const useStatus = () => use(StatusContext)

export function useLevel() {
  const engine = useEngine()
  return useSyncExternalStore(engine.subscribeLevel, engine.getLevel, () => 0)
}

/** Engine, its current state, and `l` to show a built-in label in the user's language. */
export function useVaani() {
  const engine = useEngine()
  const state = useSyncExternalStore(engine.subscribe, engine.get, engine.getServerState)
  useSyncExternalStore(subscribeTranslations, translationVersion, serverTranslationVersion)
  const l = (message: Bilingual) => localText(message, state.languageId)
  return { engine, state, data: state.data, l }
}
