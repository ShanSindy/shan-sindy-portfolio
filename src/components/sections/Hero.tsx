import { ArrowRight, FileText, Mail } from 'lucide-react'
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import type { PointerEvent } from 'react'
import { profile } from '../../data/profile'
import { resume } from '../../data/resume'
import { Portrait } from '../hero/Portrait'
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
      className="relative overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20 lg:pt-28 lg:pb-24 xl:pt-32">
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
              {resume ? (
                <ButtonLink
                  href={resume.url}
                  download={resume.fileName}
                  variant="secondary"
                  leadingIcon={FileText}
                >
                  Download Resume
                </ButtonLink>
              ) : (
                <ButtonLink href="#resume" variant="secondary" leadingIcon={FileText}>
                  Resume
                </ButtonLink>
              )}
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

        <m.dl
          {...enter(6)}
          className="glass mt-16 grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2 lg:mt-24 lg:grid-cols-4"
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
    </section>
  )
}
