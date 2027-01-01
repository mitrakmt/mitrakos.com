import rehypePrism from '@mapbox/rehype-prism'
import nextMDX from '@next/mdx'
import remarkGfm from 'remark-gfm'

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'mdx'],
  images: {
    // Next's defaults, plus 1440 for a 44rem screenshot on a 2x screen (1920 was
    // the next one up), less 3840: nothing here is shown that large.
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048],
    // The award badges in the footer.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.webdesignawards.io',
        pathname: '/badges/**',
      },
    ],
  },
  experimental: {
    outputFileTracingIncludes: {
      // Every route, not just /articles: getAllArticles() reads these files at
      // request time, and pages that revalidate (home, /stats, /projects)
      // otherwise re-render on the server with an empty list of articles.
      // The fonts are for the social card, which can re-render there too.
      '/**': ['./src/app/articles/**/*.mdx', './src/lib/fonts/*.ttf'],
    },
  },
}

const withMDX = nextMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypePrism],
  },
})

export default withMDX(nextConfig)
