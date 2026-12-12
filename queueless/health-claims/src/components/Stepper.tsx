import { cx } from './Layout'
import type { ClaimStatus } from '../lib/claims'

export function Stepper({ status }: { status: ClaimStatus }) {
  const steps: Array<{ key: ClaimStatus; label: string }> = [
    { key: 'submitted', label: 'Submitted' },
    { key: 'verifying', label: 'Verification' },
    { key: 'insurer_review', label: 'Insurer review' },
    { key: 'approved', label: 'Approved' },
    { key: 'settled', label: 'Settled' },
  ]
  const rejected = status === 'rejected'
  const current = rejected ? 0 : steps.findIndex((step) => step.key === status)

  return (
    <ol className="flex flex-col gap-0 sm:flex-row sm:items-start sm:justify-between">
      {steps.map((step, index) => {
        const done = !rejected && index < current
        const active = !rejected && index === current
        return (
          <li key={step.key} className="relative flex flex-1 gap-3 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-2 sm:pb-0">
            <span
              className={cx(
                'grid size-7 shrink-0 place-items-center rounded-full border text-[12px] font-semibold',
                done && 'border-brand bg-brand text-white',
                active && 'border-brand bg-brand-soft text-brand',
                !done && !active && 'border-line-strong bg-surface text-faint',
                rejected && index === 0 && 'border-bad bg-bad-soft text-bad',
              )}
            >
              {done ? '✓' : index + 1}
            </span>
            <span
              className={cx(
                'text-[12.5px] sm:text-center',
                (done || active) && 'font-medium text-ink',
                !done && !active && 'text-faint',
                rejected && index === 0 && 'font-medium text-bad',
              )}
            >
              {step.label}
              {rejected && index === 0 && ' — rejected'}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={cx(
                  'absolute left-[13px] top-7 h-[calc(100%-28px)] w-px sm:hidden',
                  done ? 'bg-brand' : 'bg-line-strong',
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
