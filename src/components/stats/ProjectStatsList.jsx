import clsx from 'clsx'

import { CategoryLabel } from '@/components/Category'
import { SortableTable } from '@/components/stats/SortableTable'
import { Sparkline } from '@/components/stats/Sparkline'
import { ChangeBadge, ChangeBadgeSlot } from '@/components/stats/StatTile'
import { formatDay, formatMonth, formatNumber } from '@/lib/stats'

/** Superscript marker tying a row to the footnotes under the table. */
function FootnoteMark({ number }) {
  if (!number) return null
  return (
    <sup className="ml-0.5 text-[0.65rem] font-medium text-signal">
      <a href={`#stats-note-${number}`} className="hover:underline">
        {number}
      </a>
    </sup>
  )
}

function ProjectName({ project, footnote }) {
  const label = (
    <>
      {project.name}
      <FootnoteMark number={footnote} />
    </>
  )

  if (!project.url) {
    return (
      <span className="font-semibold text-ink">
        {label}
      </span>
    )
  }
  return (
    <span className="font-semibold text-ink">
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors duration-150 hover:text-signal"
      >
        {project.name}
      </a>
      <FootnoteMark number={footnote} />
    </span>
  )
}

/**
 * "Not published" rather than "0", as in the revenue list: having no figure to
 * show is not a claim that nobody visited.
 */
function NotPublished() {
  return (
    <span
      className="text-faint"
      title="No Google Analytics figures are available for this project, so no traffic is published for it."
    >
      Not published
    </span>
  )
}

/**
 * "—" rather than a number in the two cases where a figure would mislead: a
 * project that has genuinely gone quiet, and one whose tag broke.
 */
function LatestCell({ project, className }) {
  if (project.gapped) {
    return (
      <span
        className={clsx('text-faint', className)}
        title={`Not measured — ${project.trackingGap.reason} on ${formatDay(
          project.trackingGap.since,
        )}`}
      >
        —
      </span>
    )
  }
  if (project.dormant) {
    return (
      <span
        className={clsx('text-faint', className)}
        title="No traffic recorded in the last three months"
      >
        —
      </span>
    )
  }
  return (
    <span className={clsx('tabular-nums', className)}>
      {formatNumber(project.latest)}
    </span>
  )
}

export function ProjectStatsList({
  projects,
  latestMonth,
  footnoteNumbers = new Map(),
}) {
  return (
    <>
      {/* Desktop: a real table — press tends to read and cite these. */}
      <SortableTable
        caption={`Visitors by project for ${formatMonth(latestMonth)}, with lifetime totals since each project launched.`}
        defaultSort="lifetime"
        columns={[
          { label: 'Project' },
          { label: '12-month trend' },
          { label: formatMonth(latestMonth), key: 'latest' },
          { label: 'Lifetime visitors', key: 'lifetime' },
          { label: 'Lifetime views', key: 'views' },
        ]}
        rows={projects.map((project) => ({
          id: project.id,
          values: {
            latest:
              project.gapped || project.dormant ? null : project.latest,
            lifetime: project.lifetime?.users,
            views: project.lifetime?.pageViews,
          },
          cells: (
            <>
              <th scope="row" className="py-4 pr-4 text-left font-normal">
                <div className="flex items-center gap-3">
                  <ProjectName
                    project={project}
                    footnote={footnoteNumbers.get(project.id)}
                  />
                  <CategoryLabel category={project.category} />
                </div>
                <p className="max-w-md text-xs text-faint">
                  {project.description}
                </p>
              </th>
              {project.isUnpublished ? (
                <td colSpan={4} className="px-4 py-4 text-left">
                  <NotPublished />
                </td>
              ) : project.isExternal ? (
                // The GA columns mean specific things — a 12-month trend, a
                // month's visitors, a lifetime total. None of them are what a
                // weekly headcount is, so the figure is stated in its own
                // words across the row instead of being dropped into a column
                // whose header would mislabel it.
                <td colSpan={4} className="px-4 py-4 text-left">
                  <span className="font-semibold tabular-nums text-ink">
                    {formatNumber(project.external.users)}
                  </span>{' '}
                  <span className="text-muted">
                    {project.external.metric}, from the {project.external.source}
                  </span>
                </td>
              ) : (
                <>
                  <td className="px-4 py-4">
                    <Sparkline
                      data={project.reliable}
                      dormant={project.dormant || project.gapped}
                      className="h-8 w-28"
                    />
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end">
                      <LatestCell
                        project={project}
                        className="font-semibold text-ink"
                      />
                      <ChangeBadgeSlot
                        change={project.dormant ? null : project.change}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold tabular-nums text-ink">
                    {formatNumber(project.lifetime.users)}
                  </td>
                  <td className="py-4 pl-4 text-right tabular-nums text-muted">
                    {formatNumber(project.lifetime.pageViews)}
                  </td>
                </>
              )}
            </>
          ),
        }))}
      />

      {/* Mobile: the same rows as cards, so nothing scrolls sideways. */}
      <ul role="list" className="divide-y divide-line border-y border-line md:hidden">
        {projects.map((project) => (
          <li
            key={project.id}
            className="py-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <ProjectName
                  project={project}
                  footnote={footnoteNumbers.get(project.id)}
                />
                <p className="mt-0.5 text-xs text-muted">
                  {project.description}
                </p>
              </div>
              <CategoryLabel category={project.category} />
            </div>

            {project.isUnpublished ? (
              <p className="mt-4 text-sm">
                <NotPublished />
              </p>
            ) : project.isExternal ? (
              <dl className="mt-4 text-sm">
                <dt className="text-xs text-muted first-letter:uppercase">
                  {project.external.metric}, {project.external.source}
                </dt>
                <dd className="mt-0.5 font-medium text-ink tabular-nums">
                  {formatNumber(project.external.users)}
                </dd>
              </dl>
            ) : (
              <>
                <Sparkline
                  data={project.reliable}
                  dormant={project.dormant || project.gapped}
                  className="mt-4 h-8 w-full"
                />

                <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted">
                      {formatMonth(latestMonth, { short: true })}
                    </dt>
                    <dd className="mt-0.5 flex flex-col items-start gap-1">
                      <LatestCell
                        project={project}
                        className="font-medium text-ink"
                      />
                      {!project.dormant && (
                        <ChangeBadge change={project.change} />
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">
                      Visitors
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {formatNumber(project.lifetime.users)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">
                      Views
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {formatNumber(project.lifetime.pageViews)}
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
