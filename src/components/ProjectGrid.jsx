'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'

import { CategorySwatch } from '@/components/Category'
import { usePrefersReducedMotion } from '@/components/animations/usePrefersReducedMotion'

const plurals = {
  Product: 'Products',
  Agency: 'Agencies',
  Content: 'Content',
  Community: 'Community',
}

const timing = { duration: 350, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }

/** Where each card on show is now, by element, part-way through a move or not. */
const readPlaces = (list) =>
  new Map(
    [...list.children]
      .filter((card) => !card.hidden)
      .map((card) => [card, card.getBoundingClientRect()]),
  )

/**
 * The project cards, narrowed by category. Cards slide to their new places.
 *
 * Filtered-out cards are hidden, not removed, so that their screenshots are
 * still there, already decoded, when they come back.
 */
export function ProjectGrid({ items }) {
  const [category, setCategory] = useState(null)
  const shouldReduceMotion = usePrefersReducedMotion()
  const listRef = useRef(null)
  const placesRef = useRef(null)

  function choose(id) {
    if (id === category) return
    if (!shouldReduceMotion) placesRef.current = readPlaces(listRef.current)
    setCategory(id)
  }

  // The new layout is in place but not yet painted: start every card from where
  // it was and let it slide, and fade in the ones that were not there.
  useLayoutEffect(() => {
    const before = placesRef.current
    placesRef.current = null
    if (!before) return

    for (const card of listRef.current.children) {
      card.getAnimations().forEach((animation) => animation.cancel())
    }
    for (const [card, to] of readPlaces(listRef.current)) {
      const from = before.get(card)
      if (!from) {
        card.animate({ opacity: [0, 1] }, timing)
      } else if (from.left !== to.left || from.top !== to.top) {
        const offset = `translate(${from.left - to.left}px, ${from.top - to.top}px)`
        card.animate({ transform: [offset, 'none'] }, timing)
      }
    }
  }, [category])

  const filters = [
    { id: null, label: 'All', count: items.length },
    ...Object.entries(plurals)
      .map(([id, label]) => ({
        id,
        label,
        count: items.filter((item) => item.category === id).length,
      }))
      .filter((filter) => filter.count > 0),
  ]

  return (
    <>
      <div
        role="group"
        aria-label="Filter projects by category"
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {filters.map(({ id, label, count }) => (
          <button
            key={label}
            type="button"
            aria-pressed={category === id}
            onClick={() => choose(id)}
            className={clsx(
              'flex h-10 flex-none items-center gap-2 rounded-lg px-3.5 text-sm ring-1 ring-inset transition-colors duration-150',
              category === id
                ? 'bg-ink font-semibold text-ground ring-ink'
                : 'text-muted ring-line hover:bg-raised/60 hover:text-ink',
            )}
          >
            {id && <CategorySwatch category={id} />}
            {label}
            <span
              className={clsx(
                'tabular-nums',
                category === id ? 'text-ground/70' : 'text-faint',
              )}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      <ul
        ref={listRef}
        role="list"
        className="mt-10 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
      >
        {items.map((item) => (
          <li
            key={item.id}
            hidden={category !== null && item.category !== category}
          >
            {item.card}
          </li>
        ))}
      </ul>
    </>
  )
}
