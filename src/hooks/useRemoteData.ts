import { useEffect, useState } from 'react'

export type RemoteData<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T; /** When the data was received (ms since epoch). */ updatedAt: number }
  | { status: 'error' }

type Settled<T> = { ok: true; data: T; updatedAt: number } | { ok: false }

/**
 * Runs `load` once `enabled` becomes true and reports loading, success or
 * error. `load` must be a stable function (for example, defined at module
 * level); it receives `fresh: true` for refreshes. Until `enabled` is true the
 * status stays "loading", so callers can show a skeleton.
 *
 * With `refreshMs`, the data reloads on that interval while the tab is
 * visible, and straight away when a visitor returns to a stale tab. A failed
 * refresh keeps the last good data.
 */
export function useRemoteData<T>(
  load: (fresh: boolean) => Promise<T>,
  enabled: boolean,
  refreshMs?: number,
): RemoteData<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  // Initial load.
  useEffect(() => {
    if (!enabled) return
    let active = true
    load(false).then(
      (data) => {
        if (active) setSettled({ ok: true, data, updatedAt: Date.now() })
      },
      () => {
        if (active) setSettled({ ok: false })
      },
    )
    return () => {
      active = false
    }
  }, [enabled, load])

  // Periodic refresh.
  useEffect(() => {
    if (!enabled || !refreshMs) return
    let active = true
    let lastAttempt = Date.now()

    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      lastAttempt = Date.now()
      load(true).then(
        (data) => {
          if (active) setSettled({ ok: true, data, updatedAt: Date.now() })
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
  }, [enabled, load, refreshMs])

  if (settled === null) return { status: 'loading' }
  return settled.ok
    ? { status: 'success', data: settled.data, updatedAt: settled.updatedAt }
    : { status: 'error' }
}
