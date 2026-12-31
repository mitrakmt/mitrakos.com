'use client'

import { useEffect, useRef } from 'react'

/** A line along the foot of the header that fills as the article is read. */
export function ReadingProgress() {
  const ref = useRef(null)

  useEffect(() => {
    function update() {
      const article = document.querySelector('[data-mdx-content]')
      if (!article || !ref.current) return
      const { top, height } = article.getBoundingClientRect()
      const distance = height - window.innerHeight * 0.6
      const read = Math.min(1, Math.max(0, (160 - top) / Math.max(1, distance)))
      ref.current.style.transform = `scaleX(${read})`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed inset-x-0 top-16 z-50 h-0.5 origin-left scale-x-0 bg-signal"
    />
  )
}
