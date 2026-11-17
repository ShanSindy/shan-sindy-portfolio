import { profile } from '../../data/profile'
import { ButtonLink } from '../ui/ButtonLink'
import { Reveal } from '../ui/Reveal'
import { ExchangeCard } from '../project/ExchangeCard'

export function Hero() {
  const { hero, facts } = profile

  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* Soft accent wash behind the hero; purely decorative. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.18em] text-muted uppercase">{hero.eyebrow}</p>

            <h1 id="hero-heading" className="mt-6">
              <span className="block font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
                {profile.name}
              </span>
              <span className="mt-5 block font-display text-3xl leading-[1.1] text-muted italic sm:text-4xl">
                {hero.headline[0]} <span className="text-accent">{hero.headline[1]}</span>
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg text-pretty text-muted">{hero.intro}</p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="#work" icon="arrow-right">
                Read the MediBridge case study
              </ButtonLink>
              <ButtonLink href="#resume" variant="secondary">
                Resume
              </ButtonLink>
              <ButtonLink href="#contact" variant="secondary">
                Contact
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={120} className="min-w-0 lg:col-span-5">
            <ExchangeCard />
          </Reveal>
        </div>

        <Reveal delay={200}>
          <dl className="mt-16 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-mono text-xs tracking-[0.18em] text-accent uppercase">
                  {fact.label}
                </dt>
                <dd className="mt-2 text-sm text-pretty text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
