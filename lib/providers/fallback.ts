// Dependency-free so the standalone script (node scripts/first-call.ts) and the
// Next.js server can share it. Keep this file free of imports and of TypeScript
// syntax that Node's type stripping cannot erase (enums, parameter properties).

export type FailureReason =
  | 'not_configured'
  | 'cooling_down'
  | 'rate_limited'
  | 'auth'
  | 'quota'
  | 'unsupported'
  | 'timeout'
  | 'network'
  | 'server'
  | 'bad_request'
  | 'unknown'

export class ProviderError extends Error {
  status: number | undefined
  reason: FailureReason

  constructor(message: string, options: { status?: number; reason?: FailureReason } = {}) {
    super(message)
    this.name = 'ProviderError'
    this.status = options.status
    this.reason = options.reason ?? reasonFromStatus(options.status)
  }
}

export interface Attempt {
  provider: string
  ok: boolean
  reason?: FailureReason
  status?: number
  message?: string
  ms: number
}

export class AllProvidersFailedError extends Error {
  attempts: Attempt[]

  constructor(attempts: Attempt[]) {
    super(
      `All providers failed: ${attempts
        .map((attempt) => `${attempt.provider}=${attempt.reason ?? 'unknown'}`)
        .join(', ')}`,
    )
    this.name = 'AllProvidersFailedError'
    this.attempts = attempts
  }
}

export interface ProviderStep<T> {
  name: string
  /** The credential this step would use. Omit for keyless steps (browser/mock). */
  key?: string
  /** Set false to skip the step for reasons other than a missing key. */
  enabled?: boolean
  run: (signal: AbortSignal) => Promise<T>
}

export interface FallbackOptions {
  timeoutMs?: number
  onAttempt?: (attempt: Attempt) => void
}

export interface FallbackResult<T> {
  provider: string
  value: T
  attempts: Attempt[]
  /** True when the first-choice provider was not the one that answered. */
  degraded: boolean
}

const PLACEHOLDER_PATTERN = /^(\*+|x+|your[_-].*|changeme|todo|none|null|undefined|<.*>)$/i

export function isUsableKey(value: string | undefined | null): value is string {
  if (!value) return false
  const trimmed = value.trim()
  return trimmed.length >= 8 && !PLACEHOLDER_PATTERN.test(trimmed)
}

function reasonFromStatus(status: number | undefined): FailureReason {
  if (status === undefined) return 'unknown'
  if (status === 429) return 'rate_limited'
  if (status === 401 || status === 403) return 'auth'
  if (status === 402) return 'quota'
  if (status === 408 || status === 504) return 'timeout'
  if (status === 404 || status === 400 || status === 422) return 'bad_request'
  if (status >= 500) return 'server'
  return 'unknown'
}

export function classifyFailure(error: unknown): {
  reason: FailureReason
  status?: number
  message: string
} {
  if (error instanceof ProviderError) {
    return { reason: error.reason, status: error.status, message: error.message }
  }
  const candidate = error as { status?: unknown; statusCode?: unknown; name?: unknown; message?: unknown }
  const status =
    typeof candidate?.statusCode === 'number'
      ? candidate.statusCode
      : typeof candidate?.status === 'number'
        ? candidate.status
        : undefined
  const message = typeof candidate?.message === 'string' ? candidate.message : String(error)

  if (candidate?.name === 'AbortError' || candidate?.name === 'TimeoutError') {
    return { reason: 'timeout', status, message: 'Request timed out' }
  }
  if (status !== undefined) {
    const lowered = message.toLowerCase()
    const quota = lowered.includes('insufficient_quota') || lowered.includes('quota')
    return { reason: quota && status !== 429 ? 'quota' : reasonFromStatus(status), status, message }
  }
  if (error instanceof TypeError || /fetch failed|ENOTFOUND|ECONNRE|network/i.test(message)) {
    return { reason: 'network', message }
  }
  return { reason: 'unknown', message }
}

const COOLDOWN_MS: Partial<Record<FailureReason, number>> = {
  rate_limited: 60_000,
  auth: 10 * 60_000,
  quota: 10 * 60_000,
}

const cooldowns = new Map<string, { until: number; reason: FailureReason }>()

function cooldownId(step: { name: string; key?: string }) {
  // Tail of the key only, so a newly pasted key is tried immediately.
  return `${step.name}:${step.key ? step.key.slice(-6) : ''}`
}

export function clearCooldowns() {
  cooldowns.clear()
}

/**
 * Try each provider in order and return the first success.
 *
 * A step is skipped when its key is missing or a placeholder, or while it is
 * cooling down after a 429 (60s) or an invalid/expired/exhausted key (10 min),
 * so a rate-limited free tier is not hammered on every request. Put a keyless
 * browser or mock step last and the chain can never throw.
 */
export async function withFallback<T>(
  steps: ProviderStep<T>[],
  options: FallbackOptions = {},
): Promise<FallbackResult<T>> {
  const timeoutMs = options.timeoutMs ?? 20_000
  const attempts: Attempt[] = []
  const record = (attempt: Attempt) => {
    attempts.push(attempt)
    options.onAttempt?.(attempt)
  }

  for (const step of steps) {
    const needsKey = 'key' in step
    if (step.enabled === false || (needsKey && !isUsableKey(step.key))) {
      record({ provider: step.name, ok: false, reason: 'not_configured', ms: 0 })
      continue
    }

    const id = cooldownId(step)
    const cooling = cooldowns.get(id)
    if (cooling && cooling.until > Date.now()) {
      record({
        provider: step.name,
        ok: false,
        reason: 'cooling_down',
        message: `Skipped after ${cooling.reason}`,
        ms: 0,
      })
      continue
    }

    const started = Date.now()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const value = await step.run(controller.signal)
      cooldowns.delete(id)
      record({ provider: step.name, ok: true, ms: Date.now() - started })
      return {
        provider: step.name,
        value,
        attempts,
        degraded: attempts.some((attempt) => !attempt.ok),
      }
    } catch (error) {
      const failure = controller.signal.aborted
        ? { reason: 'timeout' as FailureReason, status: undefined, message: 'Request timed out' }
        : classifyFailure(error)
      const cooldown = COOLDOWN_MS[failure.reason]
      if (cooldown) cooldowns.set(id, { until: Date.now() + cooldown, reason: failure.reason })
      record({
        provider: step.name,
        ok: false,
        reason: failure.reason,
        status: failure.status,
        message: failure.message.slice(0, 240),
        ms: Date.now() - started,
      })
    } finally {
      clearTimeout(timer)
    }
  }

  throw new AllProvidersFailedError(attempts)
}

/** fetch() that turns non-2xx responses into a classified ProviderError. */
export async function fetchOrThrow(url: string, init: RequestInit): Promise<Response> {
  const response = await fetch(url, init)
  if (response.ok) return response
  let detail = ''
  try {
    detail = (await response.text()).slice(0, 300)
  } catch {
    detail = response.statusText
  }
  const quota = /insufficient_quota|credits|billing/i.test(detail)
  throw new ProviderError(`HTTP ${response.status}: ${detail}`, {
    status: response.status,
    reason: quota && response.status !== 429 ? 'quota' : undefined,
  })
}
