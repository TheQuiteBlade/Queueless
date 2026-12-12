import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { cx } from './Layout'
import type { ClaimStatus } from '../lib/claims'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-[background-color,color,border-color,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white shadow-[0_10px_24px_-14px_rgb(13_122_111/0.9)] hover:bg-brand-dark',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-surface-2',
  ghost: 'text-muted hover:bg-black/[0.04] hover:text-ink',
  danger: 'border border-bad/30 bg-bad-soft text-bad hover:bg-bad/10',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-[13px]',
  md: 'h-11 px-5 text-[14px]',
  lg: 'h-12 px-6 text-[15px]',
}

type Props = { variant?: Variant; size?: Size; className?: string; children: ReactNode } & (
  | ({ href: string } & ComponentPropsWithoutRef<'a'>)
  | ({ href?: undefined } & ComponentPropsWithoutRef<'button'>)
)

export function Button({ variant = 'primary', size = 'md', className, children, ...rest }: Props) {
  const classes = cx(base, variants[variant], sizes[size], className)
  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as ComponentPropsWithoutRef<'a'>)}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {children}
    </button>
  )
}

const statusTone: Record<ClaimStatus, string> = {
  submitted: 'bg-info-soft text-info',
  verifying: 'bg-warn-soft text-warn',
  insurer_review: 'bg-warn-soft text-warn',
  approved: 'bg-good-soft text-good',
  settled: 'bg-good-soft text-good',
  rejected: 'bg-bad-soft text-bad',
}

export function StatusBadge({ status, label }: { status: ClaimStatus; label: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium', statusTone[status])}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-card border border-line bg-surface shadow-soft', className)}>{children}</div>
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-[12.5px] text-bad">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-[12.5px] text-faint">{hint}</span>
      ) : null}
    </label>
  )
}

export const inputClass =
  'h-11 w-full rounded-control border border-line-strong bg-surface px-3.5 text-[14px] text-ink placeholder:text-faint transition-colors focus:border-brand focus:outline-none'

export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 py-2.5">
      <span className="text-[13px] text-muted">{label}</span>
      <span className="text-right text-[13.5px] font-medium text-ink">{value}</span>
    </div>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand">{children}</p>
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow?: string
  title: string
  description?: string
  align?: 'center' | 'left'
}) {
  return (
    <div className={cx('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="text-balance text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[36px]">{title}</h2>
      {description && <p className="mt-3 text-pretty text-[16px] leading-relaxed text-muted">{description}</p>}
    </div>
  )
}

export function Notice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' }) {
  return (
    <div
      className={cx(
        'rounded-control border px-3.5 py-2.5 text-[13px] leading-relaxed',
        tone === 'warn' ? 'border-warn/25 bg-warn-soft text-warn' : 'border-line bg-surface-2 text-muted',
      )}
    >
      {children}
    </div>
  )
}
