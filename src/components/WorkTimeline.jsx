import Image from 'next/image'
import clsx from 'clsx'

import { Container } from '@/components/Container'
import logoHigglo from '@/images/logos/higglo_digital.jpg'
import logoDoubletap from '@/images/logos/doubletap.png'
import logoLively from '@/images/logos/livelyvideo.png'
import logoItalic from '@/images/logos/italic.png'
import logoVerys from '@/images/logos/verys.jpg'

// `end: null` is a role still held.
const roles = [
  {
    company: 'Doubletap Consulting',
    title: 'Founder',
    logo: logoDoubletap,
    start: 2017,
    end: null,
  },
  {
    company: 'Higglo Digital',
    title: 'Founder & CEO',
    logo: logoHigglo,
    start: 2023,
    end: null,
  },
  {
    company: 'Lively Video',
    title: 'Senior Software Engineer',
    logo: logoLively,
    start: 2018,
    end: 2025,
  },
  {
    company: 'Italic',
    title: 'UI & Payments Tech Lead',
    logo: logoItalic,
    start: 2020,
    end: 2021,
  },
  {
    company: 'Verys',
    title: 'Senior Software Engineer',
    logo: logoVerys,
    start: 2015,
    end: 2018,
  },
]

/** A bar this narrow has no room for its own dates. */
const isShort = (role) => role.end !== null && role.end - role.start < 2

const firstYear = Math.min(...roles.map((role) => role.start))

/**
 * The CV drawn against time. The roles overlap, and a list of date ranges
 * leaves the reader to work out how.
 */
export function WorkTimeline() {
  const lastYear = new Date().getFullYear() + 1
  const span = lastYear - firstYear
  const position = (year) => `${((year - firstYear) / span) * 100}%`
  const years = Array.from({ length: span }, (_, index) => firstYear + index)

  return (
    <Container className="mt-28 sm:mt-36">
      <section aria-labelledby="work">
        <h2
          id="work"
          className="type-wide text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
        >
          Work
        </h2>

        <div className="relative mt-8">
          {/* Year rules, behind every row. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 right-0 md:left-72"
          >
            {years.map((year) => (
              <span
                key={year}
                style={{ left: position(year) }}
                className="absolute inset-y-0 border-l border-line/60"
              />
            ))}
          </div>

          <div
            aria-hidden="true"
            className="type-narrow relative h-7 text-xs tabular-nums text-faint md:ml-72"
          >
            {years.map((year, index) => (
              <span
                key={year}
                style={{ left: position(year) }}
                className={clsx(
                  'absolute pl-1.5',
                  index % 2 === 1 && 'hidden sm:inline',
                )}
              >
                {year}
              </span>
            ))}
          </div>

          <ol className="relative">
            {roles.map((role) => (
              <li
                key={role.company}
                className="flex flex-col gap-3 py-3.5 md:flex-row md:items-center md:gap-0"
              >
                <div className="flex items-center gap-3 md:w-72 md:flex-none md:pr-6">
                  <Image
                    src={role.logo}
                    alt=""
                    className="h-9 w-9 flex-none rounded-full bg-surface ring-1 ring-line"
                    unoptimized
                  />
                  <p className="min-w-0 text-sm">
                    <span className="block font-semibold text-ink">
                      {role.company}
                    </span>
                    <span className="block text-muted">{role.title}</span>
                  </p>
                </div>
                <div className="relative h-8 flex-auto">
                  <span
                    style={{
                      left: position(role.start),
                      width: `calc(${position(role.end ?? lastYear)} - ${position(role.start)})`,
                    }}
                    className={clsx(
                      'absolute inset-y-0 rounded-md',
                      role.end ? 'bg-raised' : 'rounded-r-none bg-ink',
                    )}
                  />
                  <span
                    // Inside the bar where it fits, just past its end where not.
                    style={{ left: position(isShort(role) ? role.end : role.start) }}
                    className={clsx(
                      'type-narrow absolute flex h-8 items-center whitespace-nowrap pl-2.5 text-xs font-semibold tabular-nums',
                      role.end ? 'text-ink' : 'text-ground',
                    )}
                  >
                    <time dateTime={String(role.start)}>{role.start}</time>
                    &nbsp;to&nbsp;
                    {role.end ? (
                      <time dateTime={String(role.end)}>{role.end}</time>
                    ) : (
                      'now'
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Container>
  )
}
