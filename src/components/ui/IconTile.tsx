import type { ComponentType } from 'react'

interface IconTileProps {
  icon: ComponentType<{ className?: string }>
  className?: string
}

/** Rounded accent tile that frames a decorative icon. */
export function IconTile({ icon: Icon, className = '' }: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent ${className}`}
    >
      <Icon className="size-5" />
    </span>
  )
}
