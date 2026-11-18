import type { MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import portrait360 from '../../assets/images/portrait-360.webp'
import portrait720 from '../../assets/images/portrait.webp'

interface PortraitProps {
  /** Pointer offsets from the hero, already smoothed, in pixels. */
  pointerX: MotionValue<number>
  pointerY: MotionValue<number>
  name: string
}

/**
 * Hero portrait: the supplied illustration inside a glowing ring with an
 * orbiting arc, a slow float and gentle pointer parallax. All movement is
 * turned off when the visitor prefers reduced motion (MotionConfig + CSS).
 */
export function Portrait({ pointerX, pointerY, name }: PortraitProps) {
  return (
    <div className="relative mx-auto aspect-square w-[min(76vw,22rem)] sm:w-[25rem] lg:w-[24rem] xl:w-[27rem]">
      {/* Parallax layer */}
      <m.div className="absolute inset-0" style={{ x: pointerX, y: pointerY }}>
        {/* Float loop */}
        <m.div
          className="absolute inset-0"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Soft halo */}
          <div
            aria-hidden="true"
            className="absolute -inset-8 animate-glow-pulse rounded-full bg-accent/20 blur-3xl"
          />
          {/* Orbiting arc */}
          <div
            aria-hidden="true"
            className="ring-arc absolute -inset-3 animate-ring-spin rounded-full opacity-90"
          />
          {/* Static glowing ring */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-accent/80 shadow-[0_0_32px_var(--glow),inset_0_0_32px_var(--glow)]"
          />
          {/* Photo */}
          <div className="absolute inset-[9px] overflow-hidden rounded-full bg-sunken">
            <img
              src={portrait720}
              srcSet={`${portrait360} 360w, ${portrait720} 720w`}
              sizes="(min-width: 1280px) 27rem, (min-width: 1024px) 24rem, (min-width: 640px) 25rem, 76vw"
              width={720}
              height={720}
              alt={`Illustrated portrait of ${name}`}
              fetchPriority="high"
              decoding="async"
              className="size-full scale-[1.06] object-cover"
            />
          </div>
        </m.div>
      </m.div>
    </div>
  )
}
