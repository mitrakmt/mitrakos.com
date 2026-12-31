'use client'

import { useState } from 'react'
import clsx from 'clsx'

import { SortIcon } from '@/components/Icons'

/**
 * A table whose numeric columns can be re-ranked.
 *
 * Rows arrive already rendered by the server, each with the plain numbers it
 * sorts by, so the formatting code (and the analytics client it lives beside)
 * stays out of the browser. A row with no number for the chosen column goes to
 * the bottom whichever way the column runs: "not published" is not a zero.
 */
export function SortableTable({ caption, columns, rows, defaultSort }) {
  const [sort, setSort] = useState({ key: defaultSort, direction: 'desc' })

  // The untouched table keeps the server's order, which breaks ties its own way.
  const untouched = sort.key === defaultSort && sort.direction === 'desc'
  const sorted = untouched
    ? rows
    : [...rows].sort((a, b) => {
        const first = a.values[sort.key]
        const second = b.values[sort.key]
        if (first == null || second == null) {
          return (first == null) - (second == null)
        }
        return sort.direction === 'desc' ? second - first : first - second
      })

  function sortBy(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === 'desc' ? 'asc' : 'desc',
    }))
  }

  return (
    <table className="hidden w-full border-separate border-spacing-0 text-sm md:table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {columns.map((column, index) => {
            const active = sort.key === column.key
            return (
              <th
                key={column.label}
                scope="col"
                aria-sort={
                  column.key
                    ? active
                      ? sort.direction === 'desc'
                        ? 'descending'
                        : 'ascending'
                      : 'none'
                    : undefined
                }
                className={clsx(
                  'sticky top-[7.0625rem] z-10 border-b border-line bg-ground py-3 text-xs font-normal text-faint',
                  index === 0 ? 'pr-4 text-left' : 'px-4',
                  index === columns.length - 1 && 'pr-0',
                  column.key ? 'text-right' : 'text-left',
                )}
              >
                {column.key ? (
                  <button
                    type="button"
                    onClick={() => sortBy(column.key)}
                    className={clsx(
                      'inline-flex items-center gap-1 transition-colors duration-150 hover:text-ink',
                      active && 'font-semibold text-ink',
                    )}
                  >
                    {column.label}
                    <SortIcon
                      direction={active ? sort.direction : undefined}
                      className={clsx('h-3.5 w-3.5', !active && 'opacity-60')}
                    />
                  </button>
                ) : (
                  column.label
                )}
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row) => (
          <tr
            key={row.id}
            className="transition-colors duration-150 hover:bg-raised/40 [&>*]:border-b [&>*]:border-line"
          >
            {row.cells}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
