import { ArrowRight, FileText, Mail } from 'lucide-react'
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import type { PointerEvent } from 'react'
import { profile } from '../../data/profile'
import { resume } from '../../data/resume'
import { Portrait } from '../hero/Portrait'
import { SkylineBackdrop } from '../hero/SkylineBackdrop'
import { ButtonLink } from '../ui/ButtonLink'

const ease = [0.2, 0.7, 0.2, 1] as const

/** Staggered entrance for the hero text column. */
function enter(order: number) {
  return {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: 0.08 * order, ease },
  }
}

/** Largest parallax offset of the portrait, in pixels. */
const PARALLAX = 18

export function Hero() {
  const { hero, facts } = profile
  const reduceMotion = useReducedMotion()

  // Pointer position relative to the hero centre (-0.5..0.5), smoothed.
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const springX = useSpring(rawX, { stiffness: 90, damping: 18, mass: 0.5 })
  const springY = useSpring(rawY, { stiffness: 90, damping: 18, mass: 0.5 })
  const portraitX = useTransform(springX, (v) => v * PARALLAX)
  const portraitY = useTransform(springY, (v) => v * PARALLAX)

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    rawX.set((event.clientX - rect.left) / rect.width - 0.5)
    rawY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const onPointerLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative isolate overflow-x-clip"
    >
      <div className="page-container pt-14 pb-16 sm:pt-20 lg:pt-28 lg:pb-24 xl:pt-32">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <m.p
              {...enter(0)}
              className="font-mono text-[10px] font-medium tracking-[0.12em] text-muted uppercase sm:text-[11px] sm:tracking-[0.16em]"
            >
              {hero.eyebrow}
            </m.p>

            <m.h1
              {...enter(1)}
              id="hero-heading"
              className="mt-5 font-display text-5xl leading-[0.98] font-bold tracking-tight sm:text-7xl lg:text-[5.5rem] xl:text-[6.25rem]"
            >
              {profile.name}
            </m.h1>

            <m.p
              {...enter(2)}
              className="mt-6 max-w-2xl font-display text-2xl leading-[1.2] font-semibold tracking-tight text-balance sm:text-3xl lg:text-[2.25rem]"
            >
              {hero.positioning[0]} <span className="text-glow">{hero.positioning[1]}</span>
            </m.p>

            <m.p {...enter(3)} className="mt-6 max-w-[38rem] text-base text-pretty text-muted sm:text-lg">
              {hero.intro}
            </m.p>

            <m.div {...enter(4)} className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="#projects" trailingIcon={ArrowRight}>
                View Projects
              </ButtonLink>
              <ButtonLink href={resume.url} variant="secondary" leadingIcon={FileText} external>
                View Resume
                <span className="sr-only"> (PDF)</span>
              </ButtonLink>
              <ButtonLink href="#contact" variant="secondary" leadingIcon={Mail}>
                Contact Me
              </ButtonLink>
            </m.div>
          </div>

          <m.div
            className="py-4 lg:col-span-5"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
          >
            <Portrait pointerX={portraitX} pointerY={portraitY} name={profile.name} />
          </m.div>
        </div>

        <div className="relative mt-48 sm:mt-56 lg:mt-44 xl:mt-40">
          {/* Nashville skyline, behind all hero content (-z-10 inside the
              isolated section). Mobile and tablet: a 3:1 band rising from
              behind the facts strip, centred on the AT&T Building (57.3%
              across the image). Desktop: centred, up to 1320px wide, shifted
              down by 17% of its own height so the riverbank (79% down the
              image) sits just above the strip and the water stays behind it. */}
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[calc(100%-3rem)] left-1/2 -z-10 aspect-[3/1] h-[240px] -translate-x-[57.3%] opacity-90 [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent,#000_10%,#000_86%,transparent),linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] sm:h-[300px] lg:bottom-full lg:h-auto lg:w-screen lg:max-w-[min(2172px,max(1320px,72vw))] lg:-translate-x-1/2 lg:translate-y-[17%]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 1.2, delay: 0.3, ease }}
          >
            <SkylineBackdrop sizes="(min-width: 1024px) min(100vw, 2172px), (min-width: 640px) 900px, 720px" />
          </m.div>

          <m.dl
            {...enter(6)}
            className="glass grid gap-px overflow-hidden rounded-2xl bg-canvas/80 sm:grid-cols-2 lg:grid-cols-4"
          >
            {facts.map((fact) => (
              <div key={fact.label} className="px-5 py-4 sm:px-6 sm:py-5">
                <dt className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase">
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-sm text-pretty text-ink">{fact.value}</dd>
              </div>
            ))}
          </m.dl>
        </div>
      </div>
    </section>
  )
}
