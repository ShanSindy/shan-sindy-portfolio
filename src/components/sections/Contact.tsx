import { profile } from '../../data/profile'
import { Icon, type IconName } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

interface Channel {
  icon: IconName
  label: string
  value: string
  href: string
  external: boolean
}

const channels: Channel[] = [
  {
    icon: 'mail',
    label: 'Email',
    value: profile.email,
    href: `mailto:${profile.email}`,
    external: false,
  },
  {
    icon: 'github',
    label: 'GitHub',
    value: profile.github.label,
    href: profile.github.url,
    external: true,
  },
]

export function Contact() {
  return (
    <Section
      id="contact"
      index="06"
      label="Contact"
      heading={profile.contact.heading}
      intro={profile.contact.body}
    >
      <ul className="grid gap-4 md:grid-cols-2">
        {channels.map((channel, i) => (
          <li key={channel.label}>
            <Reveal delay={i * 80}>
              <a
                href={channel.href}
                {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 transition-colors duration-200 hover:border-ink sm:p-8"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-accent uppercase">
                    <Icon name={channel.icon} />
                    {channel.label}
                  </span>
                  <span className="mt-3 block font-display text-2xl leading-tight break-words sm:text-3xl">
                    {channel.value}
                  </span>
                  {channel.external && <span className="sr-only"> (opens in a new tab)</span>}
                </span>
                <Icon
                  name="arrow-up-right"
                  className="size-6 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                />
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
