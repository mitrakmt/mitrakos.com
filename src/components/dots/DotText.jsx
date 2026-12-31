'use client'

import { useEffect } from 'react'
import clsx from 'clsx'

import { layoutText } from '@/components/dots/layouts'
import { useDotCanvas } from '@/components/dots/useDotCanvas'

/** A short word built from the same dots as the home page; it parts for the pointer. */
export function DotText({ text, className }) {
  const { canvasRef, engineRef, size } = useDotCanvas()

  useEffect(() => {
    if (!size) return
    let cancelled = false
    // Measured before the webfont arrives, the letters would be another shape.
    document.fonts.ready.then(() => {
      if (cancelled) return
      const { fontFamily } = getComputedStyle(document.body)
      size.engine.setTargets(
        layoutText(text, size.width, size.height, fontFamily).targets,
      )
    })
    return () => {
      cancelled = true
    }
  }, [size, text])

  return (
    <div
      aria-hidden="true"
      className={clsx('relative', className)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        engineRef.current?.setPointer({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        })
      }}
      onPointerLeave={() => engineRef.current?.setPointer(null)}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
