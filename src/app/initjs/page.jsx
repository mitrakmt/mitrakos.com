import { ArticleArchive } from '@/components/ArticleArchive'
import { SimpleLayout } from '@/components/SimpleLayout'
import { pageMetadata } from '@/lib/site'

import articles from './articles.json'

/** Medium's "Dec 26, 2022" -> "2022-12-26", for `<time dateTime>`. */
function isoDate(date) {
  const parsed = new Date(date)
  return [parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-')
}

export const metadata = pageMetadata({
  title: 'initJS: Learn JavaScript',
  description:
    'initJS is a growing library of JavaScript writing by Michael Mitrakos, from core language fundamentals through to more advanced programming topics.',
  path: '/initjs',
})

export default function InitJS() {
  // The file is roughly, but not strictly, in order.
  const archive = articles
    .map(({ title, url, date }) => ({
      title,
      url,
      dateTime: isoDate(date),
      day: date.replace(/,.*/, ''),
    }))
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime))

  return (
    <SimpleLayout
      title="Writing on all things JavaScript."
      intro="All of my long-form thoughts on programming in JavaScript."
    >
      <ArticleArchive articles={archive} />
    </SimpleLayout>
  )
}
