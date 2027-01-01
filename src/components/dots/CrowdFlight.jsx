'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

import { CategoryLabel } from '@/components/Category'
import { ExternalIcon } from '@/components/Icons'
import { Flight } from '@/components/dots/flight'
import { VISITORS_PER_DOT } from '@/components/dots/layouts'
import { categories, readColors } from '@/components/dots/useDotCanvas'

const format = (value) => value.toLocaleString('en-US')
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const dotsFor = (project) =>
  Math.max(1, Math.round(project.users / VISITORS_PER_DOT))

/**
 * The biggest projects, flown through. Scrolling moves the camera down a line of
 * their screenshots, each in a cloud with one dot for every 100 visitors, so the
 * crowd around a project is as thick as its audience is large.
 *
 * The `flight:` styles (see tailwind.config.js) only apply with scripting on,
 * motion allowed, and a window tall enough. Otherwise this is a plain grid.
 */
export function CrowdFlight({ projects, skipTo }) {
  const trackRef = useRef(null)
  const flightRef = useRef(null)

  useEffect(() => {
    const track = trackRef.current
    const find = (part) => [...track.querySelectorAll(`[data-flight="${part}"]`)]
    const [stage] = find('stage')
    const flight = new Flight(
      {
        track,
        stage,
        canvas: find('dots')[0],
        cards: find('card'),
        veils: find('veil'),
        captions: find('caption'),
        intro: find('intro')[0],
        marks: find('mark'),
      },
      projects.map(dotsFor),
      projects.map(({ category }) => Math.max(0, categories.indexOf(category))),
    )
    flightRef.current = flight
    flight.setColors(readColors())

    const onScroll = () => flight.wake()
    window.addEventListener('scroll', onScroll, { passive: true })

    // Fires on load too, and when the media query behind `flight:` flips.
    const resizeObserver = new ResizeObserver(() => flight.measure())
    resizeObserver.observe(stage)
    resizeObserver.observe(track)

    const visibilityObserver = new IntersectionObserver(([entry]) =>
      flight.setVisible(entry.isIntersecting),
    )
    visibilityObserver.observe(track)

    // The screenshots all sit in the one sticky frame, so the browser would count
    // every one as near and fetch the lot. The first few come as the section
    // does, a screen and a half early; the flight calls for the rest as it goes.
    const approachObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        flight.load(-1)
        approachObserver.disconnect()
      },
      { rootMargin: '150% 0px' },
    )
    approachObserver.observe(track)

    const themeObserver = new MutationObserver(() =>
      flight.setColors(readColors()),
    )
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => {
      window.removeEventListener('scroll', onScroll)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      approachObserver.disconnect()
      themeObserver.disconnect()
      flight.release()
    }
  }, [projects])

  function onPointerMove(event) {
    if (event.pointerType !== 'mouse') return
    flightRef.current?.setPointer(
      (event.clientX / window.innerWidth) * 2 - 1,
      (event.clientY / window.innerHeight) * 2 - 1,
    )
  }

  // Tabbing to a project's link flies there; clicking one already in view doesn't.
  function onFocus(event, index) {
    const flight = flightRef.current
    if (!flight?.active || !event.target.matches(':focus-visible')) return
    window.scrollTo({ top: flight.scrollFor(index) })
  }

  const count = words[projects.length] ?? projects.length

  return (
    <section
      ref={trackRef}
      aria-labelledby="crowds"
      style={{ '--stops': projects.length }}
      onPointerMove={onPointerMove}
      onPointerLeave={() => flightRef.current?.setPointer(0, 0)}
      className="mt-28 [--caption:17rem] sm:mt-36 sm:[--caption:15rem] flight:h-[calc(100svh+var(--stops)*62svh)]"
    >
      <div
        data-flight="stage"
        className="px-5 sm:px-8 flight:sticky flight:top-0 flight:h-[100svh] flight:overflow-hidden flight:px-0"
      >
        <canvas
          data-flight="dots"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full flight:block"
        />
        {/* Keeps the words readable over whatever is drifting behind them. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-80 bg-gradient-to-t from-ground from-35% to-transparent flight:block"
        />

        <div
          data-flight="intro"
          className="mx-auto max-w-page flight:absolute flight:inset-x-5 flight:bottom-16 flight:z-30 sm:flight:inset-x-8"
        >
          <h2
            id="crowds"
            className="type-wide text-2xl font-semibold tracking-tight text-ink sm:text-3xl flight:text-4xl sm:flight:text-6xl"
          >
            Inside the crowds
          </h2>
          <p className="mt-3 max-w-xl text-base text-muted">
            <span className="flight:hidden">
              My {count} biggest projects, from the smallest crowd to the largest.
            </span>
            <span className="hidden flight:inline">
              Every dot is still {VISITORS_PER_DOT} visitors. Scroll to fly through
              my {count} biggest projects, from the smallest crowd to the largest.
            </span>
          </p>
        </div>

        <ol
          role="list"
          className="mx-auto mt-10 grid max-w-page gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 flight:m-0 flight:block flight:max-w-none"
        >
          {projects.map((project, index) => (
            <li key={project.id}>
              {/* The caption holds the real link; this only widens the target. */}
              <a
                data-flight="card"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-hidden="true"
                className="group/card block aspect-[8/5] overflow-hidden rounded-xl bg-raised ring-1 ring-line flight:invisible flight:absolute flight:inset-x-0 flight:top-[calc(4rem+(100svh-4rem-var(--caption)-min(100vw-3rem,44rem,(100svh-9rem-var(--caption))*1.6)/1.6)/2)] flight:mx-auto flight:w-[min(100vw-3rem,44rem,(100svh-9rem-var(--caption))*1.6)] flight:will-change-transform"
              >
                <Image
                  src={project.image}
                  alt=""
                  sizes="(min-width: 752px) 44rem, calc(100vw - 2.5rem)"
                  // A lazy image that isn't displayed isn't fetched either.
                  className="h-full w-full object-cover flight:hidden flight:group-data-[near]/card:block"
                />
                <span
                  data-flight="veil"
                  className="absolute inset-0 hidden bg-ground opacity-0 flight:block"
                />
              </a>
              <div
                data-flight="caption"
                className="mt-4 flight:pointer-events-none flight:absolute flight:inset-x-5 flight:bottom-16 flight:z-30 flight:mx-auto flight:mt-0 flight:max-w-page flight:opacity-0 sm:flight:inset-x-8 lg:flight:flex lg:flight:items-end lg:flight:justify-between lg:flight:gap-12"
              >
                <div className="min-w-0">
                  <h3 className="type-wide text-lg font-semibold tracking-tight text-ink flight:text-3xl sm:flight:text-5xl">
                    {project.name}
                  </h3>
                  <p className="mt-1 max-w-xl text-sm text-muted sm:flight:text-base">
                    {project.description}
                  </p>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onFocus={(event) => onFocus(event, index)}
                    className="mt-1 inline-flex items-center gap-1 py-1 text-sm font-semibold text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
                  >
                    {project.label}
                    <ExternalIcon className="h-4 w-4" />
                  </a>
                </div>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm text-muted lg:flight:mt-0 lg:flight:flex-none lg:flight:flex-col lg:flight:items-end">
                  <span className="tabular-nums lg:flight:type-wide lg:flight:text-4xl lg:flight:font-semibold lg:flight:tracking-tight lg:flight:text-ink">
                    {format(project.users)}
                    <span className="lg:flight:hidden"> visitors</span>
                  </span>
                  <span className="hidden lg:flight:inline">
                    visitors since launch
                  </span>
                  <CategoryLabel category={project.category} />
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="absolute inset-x-5 bottom-6 z-30 mx-auto hidden max-w-page items-center gap-6 sm:inset-x-8 flight:flex">
          <div aria-hidden="true" className="flex flex-auto gap-1.5">
            {projects.map((project) => (
              <span
                key={project.id}
                className="h-0.5 flex-1 overflow-hidden rounded-full bg-line"
              >
                <span
                  data-flight="mark"
                  className="block h-full origin-left scale-x-0 bg-ink"
                />
              </span>
            ))}
          </div>
          <a
            href={`#${skipTo.id}`}
            className="-my-2 flex-none py-2 text-xs text-faint transition-colors duration-150 hover:text-ink"
          >
            Skip to {skipTo.label}
          </a>
        </div>
      </div>
    </section>
  )
}
