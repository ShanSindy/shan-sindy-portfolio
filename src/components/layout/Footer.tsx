import { profile } from '../../data/profile'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-display text-xl text-ink">
            {profile.name}
            <span className="text-accent">.</span>
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} {profile.name}. Built with React, TypeScript and Tailwind
            CSS.
          </p>
        </div>
        <p className="max-w-md text-pretty md:text-right">{profile.disclaimer}</p>
      </div>
    </footer>
  )
}
