'use client'

import { useEffect, useMemo, useState } from 'react'
import clsx from 'clsx'

import { CategorySwatch } from '@/components/Category'
import {
  allocateDots,
  layoutMonths,
  layoutProjects,
  VISITORS_PER_DOT,
} from '@/components/dots/layouts'
import { categories, useDotCanvas } from '@/components/dots/useDotCanvas'

const views = [
  { id: 'projects', label: 'By project' },
  { id: 'months', label: 'By month' },
]

const format = (value) => value.toLocaleString('en-US')
const colorOf = (project) => Math.max(0, categories.indexOf(project.category))

/**
 * Every visitor to everything on the site, drawn as dots: ringed by project, or
 * restacked by month. The figures are the published ones from /stats.
 */
export function VisitorField({ projects, months, totalUsers }) {
  const { canvasRef, engineRef, size } = useDotCanvas()
  const [view, setView] = useState('projects')
  const [focus, setFocus] = useState(-1)
  const dots = useMemo(() => allocateDots(projects), [projects])

  const layout = useMemo(() => {
    if (!size) return null
    const build = view === 'projects' ? layoutProjects : layoutMonths
    return { view, ...build(dots, size.width, size.height, colorOf) }
  }, [size, view, dots])

  useEffect(() => {
    if (layout) size.engine.setTargets(layout.targets)
  }, [layout, size])

  useEffect(() => {
    engineRef.current?.setFocus(focus)
  }, [focus, layout, engineRef])

  function onPointerMove(event) {
    // A finger is scrolling, not exploring; taps are handled by onClick.
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    engineRef.current?.setPointer(point)
    setFocus(groupAt(point))
  }

  function groupAt({ x, y }) {
    if (!layout) return -1
    if (view === 'months') {
      return Math.min(
        months.length - 1,
        Math.max(0, Math.floor((x / size.width) * months.length)),
      )
    }
    return layout.areas.findIndex(
      (area) => Math.hypot(area.x - x, area.y - y) <= area.r + 4,
    )
  }

  function onClick(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    setFocus(
      groupAt({ x: event.clientX - rect.left, y: event.clientY - rect.top }),
    )
  }

  function onPointerLeave() {
    engineRef.current?.setPointer(null)
    setFocus(-1)
  }

  const focused =
    focus === -1
      ? null
      : view === 'projects'
        ? {
            title: projects[focus].name,
            detail: `${format(projects[focus].users)} visitors since launch`,
          }
        : {
            title: months[focus].label,
            detail: `${format(months[focus].users)} visitors across every project`,
          }

  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div
          role="group"
          aria-label="Arrange the dots"
          className="flex rounded-lg bg-raised p-0.5"
        >
          {views.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => {
                setFocus(-1)
                setView(id)
              }}
              className={clsx(
                'h-9 rounded-md px-3 text-sm transition-colors duration-150',
                view === id
                  ? 'bg-surface font-semibold text-ink shadow-sm'
                  : 'text-muted hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {categories.map((category) => (
            <li key={category} className="flex items-center gap-1.5">
              <CategorySwatch category={category} />
              {category}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="relative mt-4 h-[23rem] sm:h-[30rem] lg:h-[31rem]"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onClick={onClick}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${format(totalUsers)} visitors drawn as dots, one for every ${VISITORS_PER_DOT}, grouped by the project they came to. The same figures are listed on the stats page.`}
          className="absolute inset-0 h-full w-full"
        />
        {layout?.view === 'projects' &&
          layout.areas.map(
            (area, index) =>
              area.labelled && (
                <a
                  key={projects[index].id}
                  href={projects[index].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onFocus={() => setFocus(index)}
                  onBlur={() => setFocus(-1)}
                  style={{ left: area.x, top: area.y, maxWidth: area.labelWidth }}
                  className="type-narrow absolute -translate-x-1/2 -translate-y-1/2 text-center text-[0.625rem] font-semibold leading-[1.15] text-ink hover:text-signal sm:text-[0.8125rem]"
                >
                  {projects[index].name}
                </a>
              ),
          )}
      </div>

      {view === 'months' && (
        <ol className="type-narrow flex border-t border-line pt-2 text-center text-xs text-faint">
          {months.map((month, index) => (
            <li
              key={month.id}
              className={clsx('flex-1', focus === index && 'font-semibold text-ink')}
            >
              {/* Every other label on narrow screens: twelve never fit. */}
              <span className={index % 2 === 1 ? 'hidden sm:inline' : ''}>
                {month.short}
              </span>
              <span className="sr-only">: {format(month.users)} visitors</span>
            </li>
          ))}
        </ol>
      )}

      <figcaption
        aria-live="polite"
        className="mt-4 min-h-[3rem] text-sm text-muted sm:min-h-[1.5rem]"
      >
        {focused ? (
          <>
            <span className="font-semibold text-ink">{focused.title}</span>{' '}
            <span className="tabular-nums">{focused.detail}</span>
          </>
        ) : (
          <>
            One dot is {VISITORS_PER_DOT} visitors. {format(totalUsers)} so far,
            across {projects.length} projects.
          </>
        )}
      </figcaption>
    </figure>
  )
}
