import clsx from 'clsx'

import { CategoryLabel } from '@/components/Category'
import { SortableTable } from '@/components/stats/SortableTable'
import { Sparkline } from '@/components/stats/Sparkline'
import {
  ChangeBadge,
  ChangeBadgeSlot,
  StatGrid,
  StatTile,
} from '@/components/stats/StatTile'
import { TrendChart } from '@/components/stats/TrendChart'
import { formatMonth } from '@/lib/stats'
import { formatMoney, formatMoneyCompact, getRevenue } from '@/lib/stats/revenue'

/**
 * "Not published" rather than "$0" for a project with no connected account.
 *
 * The two are entirely different claims — one is an absence of disclosure, the
 * other is a statement that the project earned nothing — and only one of them
 * is true here.
 */
function NotPublished({ className }) {
  return (
    <span
      className={clsx('text-faint', className)}
      title="No Stripe account is connected for this project, so no revenue is published for it."
    >
      Not published
    </span>
  )
}

function ProjectName({ project }) {
  const label = project.name
  if (!project.url) {
    return (
      <span className="font-semibold text-ink">
        {label}
      </span>
    )
  }
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-ink transition-colors duration-200 hover:text-signal"
    >
      {label}
    </a>
  )
}

/** Gross → net, shown as arithmetic so the headline figure can be checked. */
function NetDerivation({ lifetime, currency }) {
  const parts = [
    { label: 'Gross charged', value: lifetime.gross, sign: '' },
    { label: 'Refunds & disputes', value: -lifetime.refunded, sign: '−' },
    { label: 'Stripe fees', value: -lifetime.fees, sign: '−' },
  ]

  return (
    <div className="mt-12">
      <h3 className="text-base font-semibold text-ink">
        How the net figure is reached
      </h3>
      <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap sm:items-end">
        {parts.map((part) => (
          <div key={part.label}>
            <dt className="text-xs text-muted">
              {part.label}
            </dt>
            <dd className="mt-0.5 text-lg font-medium text-ink tabular-nums">
              {part.sign}
              {formatMoney(Math.abs(part.value), currency)}
            </dd>
          </div>
        ))}
        <div className="sm:border-l sm:border-line sm:pl-8">
          <dt className="text-xs text-muted">
            Net, lifetime
          </dt>
          <dd className="mt-0.5 text-lg font-bold text-ink tabular-nums">
            {formatMoney(lifetime.net, currency)}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export async function RevenueSection() {
  const revenue = await getRevenue()
  const { totals, caveats, currency } = revenue

  const monthLabel = formatMonth(revenue.latestMonth)
  const axis = (value) => formatMoneyCompact(value, currency)
  const value = (amount) => formatMoney(amount, currency)

  return (
    <>
      <p className="mt-3 max-w-2xl text-base text-muted">
        Read from Stripe, net of fees and refunds. Revenue is published for{' '}
        {totals.publishedProjectCount} of {totals.projectCount} projects — the
        rest have no connected Stripe account, and are shown as{' '}
        <span className="text-faint">not published</span>{' '}
        rather than as zero.
      </p>

      <StatGrid className="mt-8">
        <StatTile
          label="Net revenue, last 12 months"
          value={value(totals.trailingYearNet)}
          sublabel={`${value(totals.trailingYearGross)} gross before fees`}
        />
        <StatTile
          label={`Net in ${monthLabel}`}
          value={value(totals.monthlyNet)}
          change={totals.monthlyChange}
          sublabel="vs. the month before"
        />
        <StatTile
          label="Net revenue, lifetime"
          value={value(totals.lifetime.net)}
          sublabel={
            caveats.lifetimeIsFloor
              ? 'At least — history longer than could be read in full'
              : `Since the first payment${
                  totals.lifetime.gross
                    ? `, on ${value(totals.lifetime.gross)} charged`
                    : ''
                }`
          }
        />
        <StatTile
          label="Recurring revenue"
          value={value(totals.mrr)}
          sublabel={`${totals.activeSubscriptions} active subscription${
            totals.activeSubscriptions === 1 ? '' : 's'
          } a month`}
        />
      </StatGrid>

      <div className="mt-12">
        <h3 className="text-base font-semibold text-ink">
          Monthly net revenue
        </h3>
        <p className="mt-2 text-sm text-muted">
          {formatMonth(revenue.months[0])} – {monthLabel}
          {revenue.monthToDate
            ? `, plus ${formatMonth(revenue.monthToDate.month)} so far,`
            : '. Complete months only,'}{' '}
          after Stripe fees and refunds.
        </p>
        <TrendChart
          series={revenue.monthlySeries}
          monthToDate={revenue.monthToDate}
          valueKey="net"
          formatValue={value}
          formatAxis={axis}
          label="Monthly net revenue"
        />
      </div>

      <NetDerivation lifetime={totals.lifetime} currency={currency} />

      {/* Desktop: a real table — press tends to read and cite these. */}
      <div className="mt-12">
        <SortableTable
          caption={`Net revenue by project for ${monthLabel}, with lifetime totals and current recurring revenue.`}
          defaultSort="lifetime"
          columns={[
            { label: 'Project' },
            { label: '12-month trend' },
            { label: `${monthLabel} net`, key: 'latest' },
            { label: 'Lifetime net', key: 'lifetime' },
            { label: 'Recurring', key: 'recurring' },
          ]}
          rows={revenue.projects.map((project) => ({
            id: project.id,
            values: project.connected
              ? {
                  latest: project.latest,
                  lifetime: project.lifetime.net,
                  recurring: project.mrr,
                }
              : {},
            cells: (
              <>
                <th scope="row" className="py-4 pr-4 text-left font-normal">
                  <div className="flex items-center gap-3">
                    <ProjectName project={project} />
                    <CategoryLabel category={project.category} />
                  </div>
                  <p className="max-w-md text-xs text-faint">
                    {project.description}
                  </p>
                </th>

                {project.connected ? (
                  <>
                    <td className="px-4 py-4">
                      <Sparkline
                        data={project.monthlyNet}
                        dormant={!project.everEarned}
                        className="h-8 w-28"
                      />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end">
                        <span className="font-semibold tabular-nums text-ink">
                          {formatMoney(project.latest, project.currency)}
                        </span>
                        <ChangeBadgeSlot change={project.change} />
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold tabular-nums text-ink">
                      {formatMoney(project.lifetime.net, project.currency)}
                    </td>
                    <td className="py-4 pl-4 text-right tabular-nums text-muted">
                      {project.mrr > 0 ? (
                        <>
                          {formatMoney(project.mrr, project.currency)}
                          <span className="ml-1 text-xs">/mo</span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                  </>
                ) : (
                  // Left-aligned across the spanned columns so it reads as a
                  // statement about the row, not as the value of the last one.
                  <td colSpan={4} className="px-4 py-4 text-left">
                    <NotPublished />
                  </td>
                )}
              </>
            ),
          }))}
        />
      </div>

      {/* Mobile: the same rows as cards, so nothing scrolls sideways. */}
      <ul role="list" className="mt-8 divide-y divide-line border-y border-line md:hidden">
        {revenue.projects.map((project) => (
          <li
            key={project.id}
            className="py-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <ProjectName project={project} />
                <p className="mt-0.5 text-xs text-muted">
                  {project.description}
                </p>
              </div>
              <CategoryLabel category={project.category} />
            </div>

            {project.connected ? (
              <>
                <Sparkline
                  data={project.monthlyNet}
                  dormant={!project.everEarned}
                  className="mt-4 h-8 w-full"
                />
                <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted">
                      {formatMonth(revenue.latestMonth, { short: true })} net
                    </dt>
                    <dd className="mt-0.5 flex flex-col items-start gap-1">
                      <span className="font-medium text-ink tabular-nums">
                        {formatMoney(project.latest, project.currency)}
                      </span>
                      <ChangeBadge change={project.change} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">
                      Lifetime
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {formatMoney(project.lifetime.net, project.currency)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">
                      Recurring
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {project.mrr > 0
                        ? formatMoney(project.mrr, project.currency)
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="mt-4 text-sm">
                <NotPublished />
              </p>
            )}
          </li>
        ))}
      </ul>

      {/* Anything that would make a figure above misleading if left unsaid. */}
      {(caveats.lifetimeIsFloor ||
        caveats.incompleteMonths.length > 0 ||
        caveats.mismatchedCurrency.length > 0 ||
        caveats.discounted.length > 0 ||
        caveats.metered.length > 0) && (
        <ul className="mt-6 space-y-2 border-t border-line pt-4 text-xs text-muted   [&>li]:max-w-3xl">
          {caveats.lifetimeIsFloor && (
            <li>
              One or more accounts have a longer payment history than could be
              read in a single pass, so lifetime totals are a lower bound rather
              than an exact figure.
            </li>
          )}
          {caveats.incompleteMonths.length > 0 && (
            <li>
              The 12-month series is incomplete for{' '}
              {caveats.incompleteMonths.map((p) => p.name).join(',')} — the
              history read did not reach the start of the window.
            </li>
          )}
          {caveats.mismatchedCurrency.length > 0 && (
            <li>
              {caveats.mismatchedCurrency.map((p) => p.name).join(',')} settles
              in a different currency and is listed separately rather than
              converted, so it is excluded from the totals above.
            </li>
          )}
          {caveats.discounted.length > 0 && (
            <li>
              {caveats.discounted
                .map(
                  (p) =>
                    `${p.name} (${p.discountedSubscriptions} of ${p.activeSubscriptions})`,
                )
                .join(',')}{' '}
              — some active subscriptions carry a discount or are fully comped.
              They are counted as subscribers, but recurring revenue is stated
              after the discount, so a comped account adds a subscriber without
              adding revenue.
            </li>
          )}
          {caveats.metered.length > 0 && (
            <li>
              {caveats.metered.map((p) => p.name).join(',')} has usage-based
              pricing with no fixed monthly amount; that portion is excluded
              from recurring revenue but still counted in net revenue once
              billed.
            </li>
          )}
        </ul>
      )}
    </>
  )
}
