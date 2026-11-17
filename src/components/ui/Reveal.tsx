import * as m from 'motion/react-m'
import type { ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  /** Delay in milliseconds, for gently staggering siblings. */
  delay?: number
  /** Distance in pixels the content rises as it appears. */
  rise?: number
  className?: string
}

/**
 * Fades and lifts content into place once, the first time it scrolls into
 * view. With reduced motion enabled (see MotionConfig in App) the movement is
 * dropped and only a quick fade remains.
 */
export function Reveal({ children, delay = 0, rise = 22, className }: RevealProps) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: rise }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.65, delay: delay / 1000, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </m.div>
  )
}
