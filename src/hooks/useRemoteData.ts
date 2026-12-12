import { useCallback, useEffect, useRef, useState } from 'react'

export type RemoteData<T> = (
  | { status: 'loading' }
  | { status: 'success'; data: T; /** When the data was received (ms since epoch). */ updatedAt: number }
  | { status: 'error' }
) & {
  /** Loads again after an error, bypassing the cached result. */
  retry: () => void
}

type Settled<T> = { ok: true; data: T; updatedAt: number } | { ok: false }

/**
 * Runs `load` once `enabled` becomes true and reports loading, success or
 * error. `load` must be a stable function (for example, defined at module
 * level); it receives `fresh: true` for refreshes and retries. Until `enabled`
 * is true the status stays "loading", so callers can show a skeleton.
 *
 * With `refreshMs`, the data reloads on that interval while the tab is
 * visible, and straight away when a visitor returns to a stale tab. A failed
 * refresh keeps the last good data.
 */
export function useRemoteData<T>(
  load: (fresh: boolean) => Promise<T>,
  enabled: boolean,
  refreshMs?: number,
  /** A stable object. `check` is polled while the tab is visible; the data reloads when it resolves true. */
  probe?: { everyMs: number; check: () => Promise<boolean> },
): RemoteData<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [attempt, setAttempt] = useState(0)

  // Every load (initial, retry or refresh) gets a number. Data from a load is
  // only used if no later load has already delivered data, so a slow, older
  // response never replaces a newer one.
  const started = useRef(0)
  const delivered = useRef(0)
  const deliver = useCallback((id: number, data: T) => {
    if (id < delivered.current) return
    delivered.current = id
    setSettled({ ok: true, data, updatedAt: Date.now() })
  }, [])

  const retry = useCallback(() => {
    setSettled(null)
    setAttempt((n) => n + 1)
  }, [])

  // Initial load, and each retry.
  useEffect(() => {
    if (!enabled) return
    let active = true
    const id = ++started.current
    load(attempt > 0).then(
      (data) => {
        if (active) deliver(id, data)
      },
      () => {
        // A failure never replaces data that has already arrived (for
        // example, from a refresh that finished during a retry).
        if (active) setSettled((current) => (current?.ok ? current : { ok: false }))
      },
    )
    return () => {
      active = false
    }
  }, [enabled, load, attempt, deliver])

  // Periodic refresh.
  useEffect(() => {
    if (!enabled || !refreshMs) return
    let active = true
    let lastAttempt = Date.now()

    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      lastAttempt = Date.now()
      const id = ++started.current
      load(true).then(
        (data) => {
          if (active) deliver(id, data)
        },
        () => {
          /* keep the last good data */
        },
      )
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastAttempt >= refreshMs) refresh()
    }

    const timer = window.setInterval(refresh, refreshMs)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [enabled, load, refreshMs, deliver])

  // Freshness probe: reload only when the check says the data is out of date.
  useEffect(() => {
    if (!enabled || !probe) return
    let active = true
    let busy = false
    const run = () => {
      if (busy || document.visibilityState !== 'visible') return
      busy = true
      probe
        .check()
        .then((stale) => {
          if (!active || !stale) return
          const id = ++started.current
          return load(true).then((data) => {
            if (active) deliver(id, data)
          })
        })
        .catch(() => {
          /* keep the last good data */
        })
        .finally(() => {
          busy = false
        })
    }
    run()
    const timer = window.setInterval(run, probe.everyMs)
    document.addEventListener('visibilitychange', run)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', run)
    }
  }, [enabled, load, probe, deliver])

  if (settled === null) return { status: 'loading', retry }
  return settled.ok
    ? { status: 'success', data: settled.data, updatedAt: settled.updatedAt, retry }
    : { status: 'error', retry }
}
