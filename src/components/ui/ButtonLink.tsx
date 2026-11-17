import type { AnchorHTMLAttributes, ComponentType, ReactNode } from 'react'

type Variant = 'primary' | 'secondary'
type IconComponent = ComponentType<{ className?: string }>

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  children: ReactNode
  variant?: Variant
  /** Icon shown before the label. */
  leadingIcon?: IconComponent
  /** Icon shown after the label; nudges on hover. */
  trailingIcon?: IconComponent
  /** Opens in a new tab with safe rel attributes. */
  external?: boolean
}

const base =
  'group inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition duration-200'

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-accent-ink shadow-[0_0_28px_-6px_var(--glow)] hover:shadow-[0_0_36px_-2px_var(--glow)] hover:brightness-110',
  secondary: 'glass glow-hover text-ink',
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  leadingIcon: Leading,
  trailingIcon: Trailing,
  external = false,
  className = '',
  ...rest
}: ButtonLinkProps) {
  const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {}

  return (
    <a href={href} className={`${base} ${variants[variant]} ${className}`} {...externalProps} {...rest}>
      {Leading && <Leading className="size-4 shrink-0" />}
      {children}
      {Trailing && (
        <Trailing className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
