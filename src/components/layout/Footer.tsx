import { profile } from '../../data/profile'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 text-sm text-muted sm:px-8 md:flex-row md:items-start md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, TypeScript, Tailwind CSS and
          Motion.
        </p>
        <p className="max-w-md text-pretty md:text-right">{profile.disclaimer}</p>
      </div>
    </footer>
  )
}
