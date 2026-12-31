import Link from 'next/link'

import { Button } from '@/components/Button'
import { SimpleLayout } from '@/components/SimpleLayout'
import initjsArticles from '@/app/initjs/articles.json'
import { getAllArticles } from '@/lib/articles'
import { formatDate } from '@/lib/formatDate'
import { pageMetadata } from '@/lib/site'

function Article({ article }) {
  return (
    <li className="group relative grid gap-x-8 gap-y-2 border-t border-line py-8 sm:py-10 md:grid-cols-[9rem_1fr]">
      <time dateTime={article.date} className="whitespace-nowrap text-sm text-faint md:pt-1">
        {formatDate(article.date)}
      </time>
      <article>
        <h2 className="type-wide max-w-3xl text-balance text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          <Link
            href={`/articles/${article.slug}`}
            className="transition-colors duration-150 after:absolute after:inset-0 group-hover:text-signal"
          >
            {article.title}
          </Link>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted">
          {article.description}
        </p>
      </article>
    </li>
  )
}

export const metadata = pageMetadata({
  title: 'Articles on Software & Engineering',
  description:
    'Long-form writing by Michael Mitrakos on programming, frontend engineering, technical leadership, product design, and building high-quality web apps.',
  path: '/articles',
})

export default async function ArticlesIndex() {
  let articles = await getAllArticles()

  return (
    <SimpleLayout
      title="Writing on software design, company building, and travel."
      intro="All of my long-form thoughts on programming, leadership, product, and more, collected in chronological order."
    >
      <ul role="list" className="border-b border-line">
        {articles.map((article) => (
          <Article key={article.slug} article={article} />
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <p className="text-base text-muted">
          There are {initjsArticles.length} more on JavaScript at initJS.
        </p>
        <Button href="/initjs" variant="secondary">
          Browse the archive
        </Button>
      </div>
    </SimpleLayout>
  )
}
