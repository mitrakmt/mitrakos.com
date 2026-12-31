'use client'

import { useState } from 'react'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'

import { CategorySwatch } from '@/components/Category'
import { usePrefersReducedMotion } from '@/components/animations/usePrefersReducedMotion'

const plurals = {
  Product: 'Products',
  Agency: 'Agencies',
  Content: 'Content',
  Community: 'Community',
}

/** The project cards, narrowed by category. Cards slide to their new places. */
export function ProjectGrid({ items }) {
  const [category, setCategory] = useState(null)
  const shouldReduceMotion = usePrefersReducedMotion()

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
  const shown = category
    ? items.filter((item) => item.category === category)
    : items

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
            onClick={() => setCategory(id)}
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
        role="list"
        className="mt-10 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((item) => (
            <motion.li
              key={item.id}
              layout={shouldReduceMotion ? false : 'position'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 380, damping: 36 }
              }
            >
              {item.card}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  )
}
