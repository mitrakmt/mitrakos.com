import clsx from 'clsx'

const WIDTH = 100
const HEIGHT = 28

/**
 * Minimal trend line for a single project's monthly visitors.
 *
 * Drawn in a fixed 100×28 viewBox and stretched by CSS, so the caller controls
 * the size. `vector-effect="non-scaling-stroke"` keeps the stroke even after
 * the non-uniform scale that stretching implies.
 */
export function Sparkline({ data, className, dormant = false }) {
  if (!data?.length) return null

  const max = Math.max(...data)
  const min = Math.min(...data)
  // A flat series would divide by zero; render it as a centred line instead.
  const range = max - min || 1
  const step = data.length > 1 ? WIDTH / (data.length - 1) : WIDTH

  const points = data.map((value, index) => {
    const x = index * step
    const y =
      max === min ? HEIGHT / 2 : HEIGHT - 2 - ((value - min) / range) * (HEIGHT - 4)
    return [x, y]
  })

  const line = points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(' ')
  const area = `${line} L${WIDTH},${HEIGHT} L0,${HEIGHT} Z`
  const [lastX, lastY] = points.at(-1)

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={clsx(
        'overflow-visible',
        dormant ? 'text-faint/50' : 'text-signal',
        className,
      )}
    >
      {/* A flat series has no shape to shade, and the fill under a centred
          line reads as a solid grey bar. */}
      {max !== min && <path d={area} fill="currentColor" fillOpacity="0.1" />}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {/* The end point is a zero-length stroke: a <circle> would be stretched
          into an ellipse along with the viewBox. */}
      {!dormant && (
        <path
          d={`M${lastX},${lastY}h0`}
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  )
}
