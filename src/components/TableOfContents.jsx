'use client'

import { useEffect, useState } from 'react'
import clsx from 'clsx'

/** The article's own sections, read from the page, with the current one marked. */
export function TableOfContents() {
  const [headings, setHeadings] = useState([])
  const [active, setActive] = useState(null)

  useEffect(() => {
    const elements = [...document.querySelectorAll('[data-mdx-content] h2[id]')]
    setHeadings(elements.map(({ id, textContent }) => ({ id, textContent })))

    function update() {
      const passed = elements.filter(
        (element) => element.getBoundingClientRect().top < 160,
      )
      setActive(passed.at(-1)?.id ?? null)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  if (headings.length < 2) return null

  return (
    <nav aria-label="In this article">
      <p className="text-sm font-semibold text-ink">In this article</p>
      <ul className="mt-3 border-l border-line">
        {headings.map(({ id, textContent }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className={clsx(
                '-ml-px block border-l-2 py-1.5 pl-4 text-sm transition-colors duration-150',
                active === id
                  ? 'border-signal text-ink'
                  : 'border-transparent text-muted hover:text-ink',
              )}
            >
              {textContent}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
