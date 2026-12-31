import { GOLDEN_ANGLE } from '@/components/dots/math'

/** Visitors represented by one dot. */
export const VISITORS_PER_DOT = 100

const RING_GAP = 5
// Keeps whole dots inside the canvas; a ring's radius is to their centres.
const EDGE = 4

const toDots = (visitors) =>
  visitors > 0 ? Math.max(1, Math.round(visitors / VISITORS_PER_DOT)) : 0

/**
 * Hands every project its dots. A project keeps the same ones in both views, so
 * a dot can be followed from its ring to its month. The monthly figures can add
 * up to more than the lifetime one, since a returning visitor counts in each
 * month, so a project gets enough dots for whichever is larger.
 */
export function allocateDots(projects) {
  let start = 0
  const allocated = projects.map((project) => {
    const lifetime = toDots(project.users)
    const monthly = project.monthly.map(toDots)
    const trailing = monthly.reduce((total, dots) => total + dots, 0)
    const count = Math.max(lifetime, trailing)
    const entry = { ...project, start, count, lifetime, monthlyDots: monthly }
    start += count
    return entry
  })
  return { projects: allocated, count: start }
}

function emptyTargets(count) {
  return {
    count,
    x: new Float32Array(count),
    y: new Float32Array(count),
    alpha: new Float32Array(count),
    color: new Uint8Array(count),
    group: new Uint8Array(count),
    size: 2,
  }
}

const clampTo = (value, inset, length) =>
  Math.min(length - inset, Math.max(inset, value))

/** Pulls circles together and pushes them apart until none overlap. */
function pack(radii, width, height) {
  const aspect = width / height
  const circles = radii.map((r, index) => {
    const angle = index * GOLDEN_ANGLE + 0.6
    const distance = 26 * Math.sqrt(index)
    return {
      r,
      x: width / 2 + Math.cos(angle) * distance * aspect,
      y: height / 2 + Math.sin(angle) * distance,
    }
  })

  for (let pass = 0; pass < 420; pass++) {
    const pull = 0.03 * (1 - pass / 420)
    for (const circle of circles) {
      circle.x += ((width / 2 - circle.x) * pull) / aspect
      circle.y += (height / 2 - circle.y) * pull
    }
    for (let a = 0; a < circles.length; a++) {
      for (let b = a + 1; b < circles.length; b++) {
        const first = circles[a]
        const second = circles[b]
        const dx = second.x - first.x
        const dy = second.y - first.y
        const distance = Math.hypot(dx, dy) || 0.01
        const overlap = first.r + second.r + RING_GAP - distance
        if (overlap <= 0) continue
        // The smaller circle gives way.
        const share = second.r / (first.r + second.r)
        first.x -= (dx / distance) * overlap * share
        first.y -= (dy / distance) * overlap * share
        second.x += (dx / distance) * overlap * (1 - share)
        second.y += (dy / distance) * overlap * (1 - share)
      }
    }
    for (const circle of circles) {
      circle.x = clampTo(circle.x, circle.r + EDGE, width)
      circle.y = clampTo(circle.y, circle.r + EDGE, height)
    }
  }

  let worst = 0
  for (let a = 0; a < circles.length; a++) {
    for (let b = a + 1; b < circles.length; b++) {
      const gap =
        Math.hypot(circles[a].x - circles[b].x, circles[a].y - circles[b].y) -
        circles[a].r -
        circles[b].r
      worst = Math.max(worst, -gap)
    }
  }
  return { circles, fits: worst < 1.5 }
}

/**
 * One ring per project, its dots laid out like seeds in a sunflower. The larger
 * rings are left open in the middle to hold the project's name, unless `labels`
 * is off.
 */
export function layoutProjects(
  { projects, count },
  width,
  height,
  colorOf,
  { labels = true } = {},
) {
  const hole = width < 480 ? 29 : 42
  const labelFrom = width < 480 ? 700 : 400
  const holeOf = (project) => (labels && project.lifetime >= labelFrom ? hole : 0)

  let spacing = Math.sqrt(
    (width * height * 0.78) /
      (Math.PI * projects.reduce((total, p) => total + p.lifetime, 1)),
  )
  let packed
  for (let attempt = 0; attempt < 24; attempt++) {
    packed = pack(
      projects.map((p) => Math.sqrt(holeOf(p) ** 2 + spacing ** 2 * p.lifetime)),
      width,
      height,
    )
    if (packed.fits) break
    spacing *= 0.95
  }

  const targets = emptyTargets(count)
  targets.size = Math.max(1.2, spacing * 1.22)

  projects.forEach((project, index) => {
    const circle = packed.circles[index]
    const inner = holeOf(project) ** 2
    for (let i = 0; i < project.count; i++) {
      const dot = project.start + i
      const seed = i % Math.max(1, project.lifetime)
      const radius = Math.sqrt(inner + spacing ** 2 * (seed + 0.5))
      targets.x[dot] = circle.x + Math.cos(seed * GOLDEN_ANGLE) * radius
      targets.y[dot] = circle.y + Math.sin(seed * GOLDEN_ANGLE) * radius
      targets.alpha[dot] = i < project.lifetime ? 1 : 0
      targets.color[dot] = colorOf(project)
      targets.group[dot] = index
    }
  })

  return {
    targets,
    areas: projects.map((project, index) => ({
      ...packed.circles[index],
      labelled: holeOf(project) > 0,
      labelWidth: hole * 1.9,
    })),
  }
}

/** The same dots stacked into a column for each month, banded by category. */
export function layoutMonths({ projects, count }, width, height, colorOf) {
  const months = projects[0]?.monthlyDots.length ?? 0
  const slot = width / months
  const totals = Array.from({ length: months }, (_, month) =>
    projects.reduce((total, p) => total + p.monthlyDots[month], 0),
  )
  const tallest = Math.max(...totals, 1)

  // The largest cell at which the busiest month still fits.
  let cell = 7
  let perRow = 1
  for (; cell > 1.4; cell -= 0.05) {
    perRow = Math.max(1, Math.floor((slot * 0.8) / cell))
    if (Math.ceil(tallest / perRow) * cell <= height) break
  }

  const targets = emptyTargets(count)
  targets.size = Math.max(1.1, cell * 0.74)

  const filled = new Array(months).fill(0)
  const order = projects
    .map((project, index) => ({ project, index }))
    .sort((a, b) => colorOf(a.project) - colorOf(b.project))

  for (const { project } of order) {
    let dot = project.start
    project.monthlyDots.forEach((dots, month) => {
      for (let i = 0; i < dots; i++, dot++) {
        const position = filled[month]++
        const column = position % perRow
        const row = Math.floor(position / perRow)
        targets.x[dot] =
          slot * month + (slot - (perRow - 1) * cell) / 2 + column * cell
        targets.y[dot] = height - cell / 2 - row * cell
        targets.alpha[dot] = 1
        targets.color[dot] = colorOf(project)
        targets.group[dot] = month
      }
    })
    // Dots with no month to stand in wait, unseen, at the foot of the last one.
    for (; dot < project.start + project.count; dot++) {
      targets.x[dot] = width - slot / 2
      targets.y[dot] = height
      targets.color[dot] = colorOf(project)
      targets.group[dot] = months
    }
  }

  return { targets }
}

/** Dots standing in the shape of a short piece of text. */
export function layoutText(text, width, height, fontFamily) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.font = `800 100px ${fontFamily}`
  const fontSize = Math.min(
    (100 * width * 0.94) / context.measureText(text).width,
    height * 1.18,
  )
  context.font = `800 ${fontSize}px ${fontFamily}`
  context.textBaseline = 'middle'
  context.fillText(text, 0, height * 0.53)
  // Where each character ends, so every one of them keeps a single colour.
  const ends = [...text].map(
    (_, index) => context.measureText(text.slice(0, index + 1)).width,
  )

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  const step = width < 480 ? 5 : 8
  const points = []
  for (let y = step / 2; y < canvas.height; y += step) {
    for (let x = step / 2; x < canvas.width; x += step) {
      const alpha =
        pixels[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3]
      if (alpha > 128) points.push([x, y])
    }
  }

  const targets = emptyTargets(points.length)
  targets.size = step * 0.66
  points.forEach(([x, y], index) => {
    targets.x[index] = x
    targets.y[index] = y
    targets.alpha[index] = 1
    targets.color[index] = Math.max(0, ends.findIndex((end) => x <= end)) % 4
  })
  return { targets }
}
