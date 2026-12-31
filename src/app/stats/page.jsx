import { Container } from '@/components/Container'
import { ChevronIcon } from '@/components/Icons'
import { PageHeader } from '@/components/PageHeader'
import { SectionNav } from '@/components/SectionNav'
import { ProjectStatsList } from '@/components/stats/ProjectStatsList'
import { RevenueSection } from '@/components/stats/RevenueSection'
import { StatGrid, StatTile } from '@/components/stats/StatTile'
import { TrendChart } from '@/components/stats/TrendChart'
import {
  formatCompact,
  formatDay,
  formatMonth,
  formatNumber,
  getStats,
} from '@/lib/stats'
import { getRevenue } from '@/lib/stats/revenue'
import { pageMetadata } from '@/lib/site'

// Rebuild hourly so the published numbers track Google Analytics without a
// deploy. Without credentials this simply re-renders the committed snapshot.
export const revalidate = 3600

export const metadata = pageMetadata({
  title: 'Traffic & Revenue Stats',
  description:
    'Live traction for every project I’ve built — monthly visitors and lifetime users from Google Analytics, plus net Stripe revenue for the ones that take payments.',
  path: '/stats',
})

const sections = [
  { id: 'traffic', label: 'Traffic' },
  { id: 'projects', label: 'Projects' },
  { id: 'revenue', label: 'Revenue' },
  { id: 'methodology', label: 'Methodology' },
]

function Section({ id, title, children }) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      id={id}
      className="scroll-mt-36 pt-14 sm:pt-20"
    >
      <h2
        id={`${id}-title`}
        className="type-wide text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

function Method({ title, children }) {
  return (
    <details className="group py-1">
      <summary className="flex cursor-pointer items-center justify-between gap-6 py-3 text-base font-semibold text-ink transition-colors duration-150 hover:text-signal">
        {title}
        <ChevronIcon className="h-4 w-4 flex-none text-faint transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <p className="max-w-3xl pb-4 text-sm text-muted">{children}</p>
    </details>
  )
}

export default async function Stats() {
  // Both are cached per request, so RevenueSection below shares this fetch.
  const [stats, revenue] = await Promise.all([getStats(), getRevenue()])
  const { totals } = stats

  const footnoteNumbers = new Map(
    stats.footnotes.map((footnote, index) => [footnote.id, index + 1]),
  )

  const asDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    })

  const updated = asDate(stats.generatedAt)
  const revenueUpdated = asDate(revenue.generatedAt)

  return (
    <>
      <Container>
        <PageHeader title="The numbers behind everything I’ve built.">
          <p>
            Most portfolios show you the screenshots. This one shows you the
            traffic and the money. Every project I run is listed, with traffic
            from Google Analytics and, for the ones that take payments, revenue
            straight from Stripe — the ones that took off, the ones that quietly flatlined,
            and exactly what each has earned after fees.
          </p>
          <p className="text-sm text-faint">
            Journalists and partners are welcome to cite anything here. Last
            updated {updated}.
          </p>
        </PageHeader>
      </Container>

      <SectionNav sections={sections} />

      <Container>
        <Section id="traffic" title="Traffic">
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
            />
            <StatTile
              label="Visitors, last 12 months"
              value={formatCompact(totals.trailingYearUsers)}
              sublabel={`${formatNumber(totals.trailingYearUsers)} across all projects`}
            />
            <StatTile
              label="Lifetime page views"
              value={formatCompact(totals.lifetimePageViews)}
              sublabel={`Across ${formatNumber(totals.lifetimeSessions)} sessions`}
            />
          </StatGrid>

          <h3 className="mt-14 text-base font-semibold text-ink">
            Monthly visitors across all projects
          </h3>
          <p className="mt-1 text-sm text-muted">
            {formatMonth(stats.months[0])} – {formatMonth(stats.latestMonth)}
            {stats.monthToDate
              ? `, plus ${formatMonth(stats.monthToDate.month)} so far.`
              : '. Complete months only.'}
          </p>
          <TrendChart
            series={stats.monthlySeries}
            monthToDate={stats.monthToDate}
          />
        </Section>

        <Section id="projects" title={`All ${totals.projectCount} projects`}>
          <p className="mb-6 mt-3 max-w-2xl text-base text-muted">
            Ranked by lifetime visitors.{' '}
            {/* "12 of the 12" reads as a near-miss rather than a clean sweep. */}
            {totals.measuredProjectCount === totals.gaProjectCount
              ? `All ${totals.gaProjectCount} tracked in Google Analytics recorded traffic in the last three months`
              : `${totals.measuredProjectCount} of the ${totals.gaProjectCount} tracked in Google Analytics recorded traffic in the last three months`}
            {totals.gappedProjectCount > 0 &&
              `, and ${totals.gappedProjectCount} is currently unmeasured`}
            .
            {totals.externalProjectCount > 0 && (
              <>
                {' '}
                {totals.externalProjectCount === 1
                  ? 'One more is'
                  : `${totals.externalProjectCount} more are`}{' '}
                measured elsewhere and listed after them, since a figure that
                is not a lifetime visitor count has no place in that ranking.
              </>
            )}
            {totals.unpublishedProjectCount > 0 && (
              <>
                {' '}
                {totals.unpublishedProjectCount === 1
                  ? 'The last has'
                  : `The last ${totals.unpublishedProjectCount} have`}{' '}
                no Google Analytics figures to show yet, and{' '}
                {totals.unpublishedProjectCount === 1 ? 'is' : 'are'} marked{' '}
                <span className="text-faint">
                  not published
                </span>{' '}
                rather than zero.
              </>
            )}
          </p>
          <ProjectStatsList
            projects={stats.projects}
            latestMonth={stats.latestMonth}
            footnoteNumbers={footnoteNumbers}
          />

          {stats.footnotes.length > 0 && (
            <ol id="notes" className="mt-8 scroll-mt-36 space-y-3 text-sm text-muted">
              {stats.footnotes.map((footnote, index) => (
                <li
                  key={footnote.id}
                  id={`stats-note-${index + 1}`}
                  className="flex max-w-3xl scroll-mt-36 gap-3 rounded target:text-ink"
                >
                  <span className="font-semibold tabular-nums text-signal">
                    {index + 1}
                  </span>
                  <span>
                    <span className="font-semibold text-ink">
                      {footnote.name}:
                    </span>{' '}
                    {footnote.gap && (
                      <>
                        not measured since {formatDay(footnote.gap.since)} —{' '}
                        {footnote.gap.reason}. Lifetime totals are unaffected;
                        monthly figures from that date are withheld rather than
                        reported as a decline.
                        {footnote.note ? ' ' : ''}
                      </>
                    )}
                    {footnote.external && (
                      <>
                        measured by the {footnote.external.source} rather than
                        Google Analytics, because an extension runs in the
                        browser rather than on a site. {' '}
                        {formatNumber(footnote.external.users)}{' '}
                        {footnote.external.metric} as of{' '}
                        {formatDay(footnote.external.asOf)} — a current
                        headcount, not a cumulative total, so it is listed
                        separately and is not added to the lifetime visitor or
                        page-view figures above.
                        {footnote.note ? ' ' : ''}
                      </>
                    )}
                    {footnote.baseline && (
                      <>
                        {formatNumber(footnote.baseline.pageViews)} of the
                        lifetime page views were earned on{' '}
                        {footnote.baseline.source} —{' '}
                        {footnote.baseline.reason}. That figure is fixed and
                        counted once; the{' '}
                        {formatNumber(footnote.baseline.measured.pageViews)}{' '}
                        views and{' '}
                        {formatNumber(footnote.baseline.measured.users)}{' '}
                        visitors measured since are Google Analytics’, and
                        only those appear in the monthly figures and the trend.
                        Because {footnote.baseline.source} reports views rather
                        than unique readers, it is counted in page views only
                        and adds nothing to the visitor totals.
                        {footnote.note ? ' ' : ''}
                      </>
                    )}
                    {footnote.note}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <Section id="revenue" title="Revenue">
          <RevenueSection />
        </Section>

        <Section id="methodology" title="Methodology">
          <div className="mt-6 divide-y divide-line border-y border-line">
            <Method title="Where the numbers come from">
                Google Analytics 4, one property per project, read directly via
                the Analytics Data API. One figure is not GA’s: the
                audience InitJS built on Medium before the site had analytics
                of its own, which is added once to its lifetime page views and
                marked in the table. The Chrome extension is not a website and
                has no GA property at all — its audience is the Chrome Web
                Store’s own weekly figure, listed separately and excluded
                from every total on this page. Nothing else is entered by hand,
                and no figure is adjusted after it is read.
            </Method>
            <Method title="What “visitors” means">
                Monthly figures use GA4’s <em>active users</em> — people
                who actually engaged, deduplicated within the month. Lifetime
                figures use <em>total users</em> since each property started
                recording. Because a person visiting in two different months is
                counted in both, monthly figures do not sum to the lifetime
                total.
            </Method>
            <Method title="Complete months, and the month so far">
                Every total, trend, and month-on-month comparison uses complete
                months only, so a partial month never reads as a collapse in
                traffic. Where a chart is read live, the month under way is
                drawn after the complete months as a hollow bar that fills as
                the month goes on — and it is counted in no figure on this page
                until the month ends.
            </Method>
            <Method title="Dormant and unmeasured projects">
                Projects showing &ldquo;—&rdquo; either recorded no traffic for
                three or more months, or are not currently being measured
                because their analytics tag stopped reporting. Both stay listed
                with their lifetime totals rather than being quietly dropped,
                and both are excluded from the monthly figures — a broken tag is
                a measurement gap, not an audience decline. Affected projects
                are numbered in the table and explained beneath it. A project
                marked <em>not published</em> has no Google Analytics figures
                available to this page, and is counted in no total.
            </Method>
            <Method title="Where the revenue comes from">
                Stripe, one account per project, read directly from the Balance
                Transactions API — the same ledger the payouts are made from,
                not a sales figure typed in by hand.
            </Method>
            <Method title="What “net revenue” means">
                Everything charged, minus refunds, chargebacks, and every fee
                Stripe takes — in other words what actually reached the bank,
                not what was billed. Gross is shown alongside it so the
                difference is visible rather than assumed. Figures are cash
                received in the month it settled, not accrual accounting, and
                they are before tax and before any other cost of running the
                project.
            </Method>
            <Method title="Recurring revenue">
                The monthly value of currently active subscriptions, with annual
                plans divided across twelve months. It is a snapshot of what is
                billing today, not a forecast, and it excludes usage-based
                pricing that has no fixed monthly amount.
            </Method>
            <Method title="Projects with no revenue figure">
                A project marked <em>not published</em> has no Stripe account
                connected to this page. That is not a claim that it earned
                nothing — some take no payments at all, and others are billed
                through arrangements I have not made public. Where a figure is
                published it is complete for that project; nothing is netted off
                or left out to make it look better.
            </Method>
            <Method title="Traffic quality">
                Figures are GA4’s, with its standard known-bot exclusion
                applied and no further filtering. Automated traffic that GA does
                not recognise is therefore included. Where a month is visibly
                inflated by it, that is disclosed in the notes above rather than
                quietly removed, and engaged-visitor figures — which exclude
                nearly all of it — are available on request.
            </Method>
          </div>
          <p className="mt-6 text-sm text-faint">
            Traffic refreshed {updated} from {stats.source}; revenue refreshed{' '}
            {revenueUpdated} from {revenue.source}. Press enquiries:{' '}
            <a
              href="mailto:mike@higglo.io"
              className="font-semibold text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
            >
              mike@higglo.io
            </a>
            .
          </p>
        </Section>
      </Container>
    </>
  )
}
