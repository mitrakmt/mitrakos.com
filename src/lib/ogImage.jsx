import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'

import { allocateDots, layoutProjects } from '@/components/dots/layouts'
import { siteName } from '@/lib/site'
import { getStats } from '@/lib/stats'

// Shared configuration for the file-based `opengraph-image` / `twitter-image`
// conventions so both routes render an identical branded social card.
export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'
export const ogAlt = `${siteName} — Senior Software Engineer & Tech Lead`

// The dark theme, from src/styles/tailwind.css. Cards are drawn without a
// stylesheet, so the values are restated here.
const ground = '#0b1626'
const ink = '#ebf2f9'
const muted = '#aabbcf'
const categoryColors = {
  Product: '#2bb5a6',
  Content: '#b07a10',
  Agency: '#5270ee',
  Community: '#f4605c',
}

// The renderer can't read variable or WOFF2 fonts, so these are two fixed
// styles cut from the same Archivo the site loads.
const loadFont = (file) =>
  readFile(path.join(process.cwd(), 'src/lib/fonts', file))

const rings = { width: 600, height: 590 }

/** The home page's visitor rings, one dot per 100 people, as an image. */
async function drawRings() {
  const stats = await getStats()
  const projects = stats.projects.filter(({ lifetime }) => lifetime?.users > 0)
  const names = Object.keys(categoryColors)

  const { targets } = layoutProjects(
    allocateDots(
      projects.map(({ category, lifetime }) => ({
        category,
        users: lifetime.users,
        monthly: [],
      })),
    ),
    rings.width,
    rings.height,
    ({ category }) => Math.max(0, names.indexOf(category)),
    { labels: false },
  )

  const radius = (targets.size / 2).toFixed(2)
  const dots = Array.from(targets.x, (x, dot) => {
    const fill = categoryColors[names[targets.color[dot]]]
    return `<circle cx="${x.toFixed(1)}" cy="${targets.y[dot].toFixed(1)}" r="${radius}" fill="${fill}"/>`
  })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${rings.width}" height="${rings.height}">${dots.join('')}</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

export async function createOgImage({
  title = siteName,
  subtitle = 'Senior Software Engineer &\u00a0Tech Lead',
} = {}) {
  const [wide, regular, ringsImage] = await Promise.all([
    loadFont('Archivo-Wide-SemiBold.ttf'),
    loadFont('Archivo-Regular.ttf'),
    drawRings(),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          backgroundColor: ground,
          fontFamily: 'Archivo',
        }}
      >
        <div
          style={{
            width: '580px',
            padding: '72px 0 68px 72px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                fontFamily: 'Archivo Wide',
                fontSize: '86px',
                letterSpacing: '-0.02em',
                lineHeight: 1.04,
                color: ink,
              }}
            >
              {title}
            </div>
            <div
              style={{
                marginTop: '28px',
                fontSize: '36px',
                lineHeight: 1.3,
                color: muted,
              }}
            >
              {subtitle}
            </div>
          </div>
          <div style={{ fontSize: '28px', color: ink }}>mitrakos.com</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src={ringsImage}
          width={rings.width}
          height={rings.height}
          style={{ position: 'absolute', right: '20px', top: '20px' }}
        />
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Archivo Wide', data: wide, weight: 600, style: 'normal' },
        { name: 'Archivo', data: regular, weight: 400, style: 'normal' },
      ],
    },
  )
}
