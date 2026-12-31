import rehypePrism from '@mapbox/rehype-prism'
import nextMDX from '@next/mdx'
import remarkGfm from 'remark-gfm'

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'mdx'],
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
