import Link from 'next/link'
import clsx from 'clsx'

import { Button } from '@/components/Button'
import { CategorySwatch } from '@/components/Category'
import { Container } from '@/components/Container'
import { Sparkline } from '@/components/stats/Sparkline'
import {
  ChangeBadgeSlot,
  StatGrid,
  StatTile,
} from '@/components/stats/StatTile'
import { inProgress } from '@/components/stats/TrendChart'
import {
  formatCompact,
  formatMonth,
  formatNumber,
  getStats,
  monthProgress,
} from '@/lib/stats'

function TopProject({ project }) {
  const Wrapper = project.url ? 'a' : 'div'
  const linkProps = project.url
    ? { href: project.url, target: '_blank', rel: 'noopener noreferrer' }
    : {}
  const silent = project.dormant || project.gapped

  return (
    <li>
      <Wrapper
        {...linkProps}
        className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,16rem)_auto]"
      >
        <div className="min-w-0">
          <p className="flex items-center gap-2.5 text-base font-semibold text-ink transition-colors duration-150 group-hover:text-signal">
            <CategorySwatch category={project.category} />
            {project.name}
          </p>
          <p className="pl-[1.125rem] text-sm text-faint">
            {formatNumber(project.lifetime.users)} lifetime visitors
          </p>
        </div>

        <Sparkline
          data={project.reliable}
          dormant={silent}
          className="hidden h-9 w-full sm:block"
        />

        {/* Stacked on a phone so the project name keeps its line; side by side
            from `sm`, where fixed widths line the figures up row to row. */}
        <div className="flex flex-none flex-col items-end sm:flex-row sm:items-center">
          {silent ? (
            <span
              className="text-right text-base text-faint sm:w-20"
              title={
                project.gapped
                  ? `Not measured — ${project.trackingGap.reason}`
                  : 'No traffic recorded in the last three months'
              }
            >
              —
            </span>
          ) : (
            <span className="text-right text-base font-semibold tabular-nums text-ink sm:w-20">
              {formatNumber(project.latest)}
            </span>
          )}
          <ChangeBadgeSlot change={silent ? null : project.change} />
        </div>
      </Wrapper>
    </li>
  )
}

/**
 * The month under way, beneath the last complete one and keyed with the same
 * hollow swatch as its bar on /stats. It is a figure to read, not to compare:
 * no change badge, and the day count travels with it so a partial month never
 * passes for a collapse.
 */
function MonthSoFar({ monthToDate }) {
  const progress = monthProgress(monthToDate.month, monthToDate.asOf)

  return (
    <div className="mt-4 border-t border-line pt-3">
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <span
          aria-hidden="true"
          className={clsx(inProgress, 'h-3 w-2.5 flex-none rounded-[2px] border')}
        />
        {formatMonth(monthToDate.month, { short: true })} so far
      </p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-xs text-faint">
        <span className="text-sm font-semibold text-ink">
          {formatCompact(monthToDate.users)}
        </span>
        day {progress.day} of {progress.days}
      </p>
    </div>
  )
}

export async function TractionSection() {
  const stats = await getStats()
  const { totals } = stats
  const topProjects = stats.projects.slice(0, 6)

  return (
    <Container className="mt-28 sm:mt-36">
      <section aria-labelledby="traction">
        <h2
          id="traction"
          className="type-wide text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
        >
          Traction
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted">
          Every project I’ve built, with the real numbers behind it — pulled from
          Google Analytics, updated automatically, and public whether the chart
          goes up or down.
        </p>

        <StatGrid className="mt-8">
          <StatTile
            label="Lifetime visitors"
            value={formatCompact(totals.lifetimeUsers)}
            sublabel={`${formatNumber(totals.lifetimeUsers)} unique people`}
          />
          <StatTile
            label={`Visitors in ${formatMonth(stats.latestMonth)}`}
            value={formatCompact(totals.monthlyUsers)}
            change={totals.monthlyChange}
            sublabel="vs. the month before"
          >
            {stats.monthToDate && (
              <MonthSoFar monthToDate={stats.monthToDate} />
            )}
          </StatTile>
          <StatTile
            label="Page views"
            value={formatCompact(totals.lifetimePageViews)}
            sublabel={`Across ${formatNumber(totals.lifetimeSessions)} sessions`}
          />
          <StatTile
            label="Projects tracked"
            value={formatNumber(totals.projectCount)}
            sublabel={`${totals.measuredProjectCount} with traffic this quarter`}
          />
        </StatGrid>

        <div className="mt-12 flex items-baseline justify-between border-b border-line pb-3">
          <h3 className="text-base font-semibold text-ink">Biggest projects</h3>
          <span className="text-sm text-faint sm:pr-16">
            Visitors in {formatMonth(stats.latestMonth)}
          </span>
        </div>
        <ul role="list" className="divide-y divide-line">
          {topProjects.map((project) => (
            <TopProject key={project.id} project={project} />
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href="/stats" variant="secondary">
            View all {totals.projectCount} projects and 12-month history
          </Button>

          {/* The summary carries the same caveated figures as /stats, so it has
              to carry the same disclosure rather than only the flattering half. */}
          {stats.footnotes.length > 0 && (
            <p className="text-sm text-faint">
              {/* Deliberately not enumerating the reasons: the previous copy
                  named them, and silently stopped being true the moment a
                  third note was added. */}
              {stats.footnotes.length === 1
                ? 'One project carries a data-quality note'
                : `${stats.footnotes.length} projects carry data-quality notes`}
              .{' '}
              <Link
                href="/stats#notes"
                className="text-muted underline decoration-line underline-offset-4 transition-colors duration-150 hover:text-signal hover:decoration-signal"
              >
                Read the notes
              </Link>
              .
            </p>
          )}
        </div>
      </section>
    </Container>
  )
}
