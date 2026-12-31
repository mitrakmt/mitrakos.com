'use client'

import { useState } from 'react'

import { ExternalIcon, SearchIcon } from '@/components/Icons'

/** A long list of articles, newest first, grouped by year and searchable. */
export function ArticleArchive({ articles }) {
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = articles.filter(({ title }) =>
    words.every((word) => title.toLowerCase().includes(word)),
  )

  const years = []
  for (const article of shown) {
    const year = article.dateTime.slice(0, 4)
    if (years.at(-1)?.year !== year) years.push({ year, articles: [] })
    years.at(-1).articles.push(article)
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <label className="relative block w-full max-w-md">
          <span className="sr-only">Search articles by title</span>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, like “hooks” or “sort”"
            className="h-11 w-full appearance-none rounded-lg border border-line bg-surface pl-10 pr-3 text-base text-ink transition-colors duration-150 placeholder:text-faint hover:border-faint/60 focus:border-signal focus:outline-none focus:ring-4 focus:ring-signal/15 sm:text-sm"
          />
        </label>
        <p role="status" className="text-sm tabular-nums text-faint">
          {shown.length === articles.length
            ? `${articles.length} articles`
            : `${shown.length} of ${articles.length} articles`}
        </p>
      </div>

      {years.length === 0 && (
        <p className="mt-12 text-base text-muted">
          No article title contains “{query}”.{' '}
          <button
            type="button"
            onClick={() => setQuery('')}
            className="font-semibold text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
          >
            Show all of them
          </button>
        </p>
      )}

      <div className="mt-12 space-y-12">
        {years.map(({ year, articles }) => (
          <section
            key={year}
            aria-labelledby={`year-${year}`}
            className="md:grid md:grid-cols-[8rem_1fr]"
          >
            <h2
              id={`year-${year}`}
              className="type-wide mb-2 self-start text-2xl font-semibold tabular-nums text-ink md:sticky md:top-24 md:mb-0"
            >
              {year}
            </h2>
            <ul role="list" className="divide-y divide-line border-t border-line">
              {articles.map((article) => (
                <li key={article.url}>
                  <a
                    href={article.url}
                    className="group flex items-baseline gap-4 py-3.5"
                  >
                    <time
                      dateTime={article.dateTime}
                      className="type-narrow w-14 flex-none text-xs tabular-nums text-faint"
                    >
                      {article.day}
                    </time>
                    <span className="flex-auto text-base text-ink transition-colors duration-150 group-hover:text-signal">
                      {article.title}
                    </span>
                    <ExternalIcon className="h-4 w-4 flex-none self-center text-faint transition-colors duration-150 group-hover:text-signal" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
