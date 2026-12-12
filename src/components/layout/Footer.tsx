import { profile } from '../../data/profile'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="page-container flex flex-col gap-4 py-10 text-sm text-muted md:flex-row md:items-start md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, TypeScript, Tailwind CSS and
          Motion.
        </p>
        <p className="max-w-md text-pretty md:text-right">{profile.disclaimer}</p>
      </div>
    </footer>
  )
}
