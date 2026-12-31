import Link from 'next/link'

import { Container } from '@/components/Container'
import { Prose } from '@/components/Prose'
import { TableOfContents } from '@/components/TableOfContents'
import { ReadingProgress } from '@/components/ReadingProgress'
import { formatDate } from '@/lib/formatDate'
import { siteName, siteUrl } from '@/lib/site'

export function ArticleLayout({ article, children }) {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      name: article.author,
      url: siteUrl,
    },
    publisher: {
      '@type': 'Person',
      name: siteName,
      url: siteUrl,
    },
    description: article.description,
    image: `${siteUrl}/opengraph-image`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': article.url,
    },
  }

  return (
    <Container className="pt-10 sm:pt-16">
      <ReadingProgress />
      <article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
        <header className="border-b border-line pb-10 sm:pb-14">
          <Link
            href="/articles"
            className="-my-2 inline-block py-2 text-sm font-semibold text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
          >
            All articles
          </Link>
          <h1 className="type-wide mt-6 max-w-4xl text-balance text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            {article.title}
          </h1>
          <time
            dateTime={article.date}
            className="mt-5 block text-base text-faint"
          >
            {formatDate(article.date)}
          </time>
        </header>
        <div className="mt-10 grid gap-x-16 sm:mt-14 lg:grid-cols-[minmax(0,44rem)_16rem] lg:justify-between">
          <Prose className="min-w-0" data-mdx-content>
            {children}
          </Prose>
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <TableOfContents />
            </div>
          </aside>
        </div>
      </article>
    </Container>
  )
}
