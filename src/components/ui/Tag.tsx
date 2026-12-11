import type { ReactNode } from 'react'

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-line px-2.5 py-1 text-[13px] text-ink">
      {children}
    </span>
  )
}
