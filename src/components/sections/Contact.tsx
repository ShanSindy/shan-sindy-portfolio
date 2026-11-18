import { ArrowUpRight, Download, ExternalLink, FileText, Mail } from 'lucide-react'
import type { ComponentType } from 'react'
import { profile } from '../../data/profile'
import { resume, resumeRequestHref } from '../../data/resume'
import { ButtonLink } from '../ui/ButtonLink'
import { GitHubIcon } from '../ui/GitHubIcon'
import { IconTile } from '../ui/IconTile'
import { Reveal } from '../ui/Reveal'
import { Eyebrow } from '../ui/Section'

interface Channel {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string
  href: string
  external: boolean
}

const channels: Channel[] = [
  { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}`, external: false },
  { icon: GitHubIcon, label: 'GitHub', value: profile.github.label, href: profile.github.url, external: true },
]

/** Lets long addresses wrap cleanly before "@" or "/" on narrow screens. */
function withBreakHints(text: string) {
  return text.split(/(?=[@/])/).map((part, i) => (
    <span key={i}>
      {i > 0 && <wbr />}
      {part}
    </span>
  ))
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-3xl border-accent/30 p-6 shadow-[0_0_80px_-40px_var(--glow)] sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-accent/15 blur-3xl"
            />

            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <Eyebrow>Let’s connect</Eyebrow>
                <h2
                  id="contact-heading"
                  className="mt-4 font-display text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
                >
                  {profile.contact.heading}
                </h2>
                <p className="mt-4 max-w-lg text-pretty text-muted">{profile.contact.body}</p>
              </div>

              <ul className="grid min-w-0 gap-3 lg:col-span-6">
                {channels.map(({ icon, label, value, href, external }) => (
                  <li key={label} className="min-w-0">
                    <a
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="group glass glow-hover flex items-center gap-3 rounded-2xl p-4 sm:gap-4 sm:p-5"
                    >
                      <IconTile icon={icon} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                          {label}
                        </span>
                        <span className="block text-[15px] font-medium [overflow-wrap:anywhere] text-ink sm:text-lg">
                          {withBreakHints(value)}
                        </span>
                        {external && <span className="sr-only"> (opens in a new tab)</span>}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="hidden size-5 shrink-0 text-muted transition-transform sm:block duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resume */}
            <div
              id="resume"
              className="relative mt-10 flex scroll-mt-28 flex-col gap-5 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <IconTile icon={FileText} />
                <div>
                  <h3 className="font-display text-lg font-semibold">Resume</h3>
                  <p className="mt-1 text-sm text-pretty text-muted">
                    {resume
                      ? 'Education, experience, skills and MediBridge on one page (PDF).'
                      : 'Education, experience, skills and MediBridge on one page. I’m happy to send the current PDF by email.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {resume ? (
                  <>
                    <ButtonLink href={resume.url} download={resume.fileName} leadingIcon={Download}>
                      Download resume
                    </ButtonLink>
                    <ButtonLink href={resume.url} variant="secondary" external trailingIcon={ExternalLink}>
                      Open
                    </ButtonLink>
                  </>
                ) : (
                  <ButtonLink href={resumeRequestHref} leadingIcon={Mail}>
                    Request my resume
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
