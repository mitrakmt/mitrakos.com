'use client'

import { useEffect, useState } from 'react'
import clsx from 'clsx'

import { Container } from '@/components/Container'

/** Jump links for a long page, stuck under the header, tracking the scroll. */
export function SectionNav({ sections }) {
  const [active, setActive] = useState(sections[0].id)

  useEffect(() => {
    function update() {
      const line = window.innerHeight * 0.35
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      let current = sections[0].id
      for (const { id } of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) current = id
      }
      setActive(atEnd ? sections.at(-1).id : current)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sections])

  return (
    <div className="sticky top-16 z-30 mt-12 border-b border-line bg-ground/95 backdrop-blur-md sm:mt-16">
      <Container>
        <nav aria-label="On this page">
          <ul className="no-scrollbar -mx-3 flex overflow-x-auto">
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  className={clsx(
                    'relative flex h-12 items-center whitespace-nowrap px-3 text-sm transition-colors duration-150',
                    active === id
                      ? 'font-semibold text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-signal'
                      : 'text-muted hover:text-ink',
                  )}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </div>
  )
}
