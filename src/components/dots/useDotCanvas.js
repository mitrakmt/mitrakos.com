'use client'

import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/components/animations/usePrefersReducedMotion'
import { DotEngine } from '@/components/dots/engine'

/** Category order, shared by the canvas colours and the layouts' indexes. */
export const categories = ['Product', 'Content', 'Agency', 'Community']

export function readColors() {
  const styles = getComputedStyle(document.documentElement)
  return categories.map(
    (category) =>
      `rgb(${styles.getPropertyValue(`--cat-${category.toLowerCase()}`).trim()})`,
  )
}

/**
 * Runs a DotEngine behind a canvas: sizes it to its box, recolours it when the
 * theme changes, pauses it off screen, and passes the pointer through.
 */
export function useDotCanvas() {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const [size, setSize] = useState(null)
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const engine = new DotEngine(canvas, { reduceMotion })
    engineRef.current = engine
    engine.setColors(readColors())

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      engine.resize(width, height)
      setSize({ width, height, engine })
    })
    resizeObserver.observe(canvas)

    const themeObserver = new MutationObserver(() =>
      engine.setColors(readColors()),
    )
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    const visibilityObserver = new IntersectionObserver(([entry]) =>
      engine.setVisible(entry.isIntersecting),
    )
    visibilityObserver.observe(canvas)

    return () => {
      resizeObserver.disconnect()
      themeObserver.disconnect()
      visibilityObserver.disconnect()
      engine.destroy()
    }
  }, [reduceMotion])

  return { canvasRef, engineRef, size }
}
