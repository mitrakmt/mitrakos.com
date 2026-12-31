import clsx from 'clsx'

import { formatChange } from '@/lib/stats'

function ArrowIcon({ direction, ...props }) {
  return (
    <svg viewBox="0 0 10 10" fill="none" aria-hidden="true" {...props}>
      <path
        d={direction === 'up' ? 'M5 8V2m0 0L2.5 4.5M5 2l2.5 2.5' : 'M5 2v6m0 0 2.5-2.5M5 8 2.5 5.5'}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ChangeBadge({ change, className }) {
  const label = formatChange(change)
  if (!label) return null

  const up = change >= 0
  return (
    <span
      className={clsx(
        'type-narrow inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-semibold tabular-nums',
        up ? 'text-signal' : 'text-faint',
        className,
      )}
    >
      <ArrowIcon direction={up ? 'up' : 'down'} className="h-2.5 w-2.5" />
      {/* Keep the sign — an arrow alone reads as growth at a glance. */}
      {label.replace('-', '−')}
    </span>
  )
}

/**
 * A fixed-width home for a ChangeBadge in a column of figures, so the figures
 * beside it line up whatever the badge says — or whether there is one at all.
 */
export function ChangeBadgeSlot({ change }) {
  return (
    <span className="flex w-16 flex-none justify-end">
      <ChangeBadge change={change} />
    </span>
  )
}

/**
 * One panel divided into figures, rather than a row of separate cards: the
 * numbers describe the same thing and are read against each other.
 */
export function StatGrid({ children, className }) {
  return (
    <div
      className={clsx(
        // The 1px gaps show the panel behind, which draws every divider.
        'grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line lg:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function StatTile({ label, value, sublabel, change, children }) {
  return (
    <div className="bg-surface p-4 sm:p-6">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="type-wide text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {value}
        </span>
        {change !== undefined && <ChangeBadge change={change} />}
      </p>
      {sublabel && <p className="mt-1 text-xs text-faint">{sublabel}</p>}
      {children}
    </div>
  )
}
