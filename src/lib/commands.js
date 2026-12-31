import { getAllArticles } from '@/lib/articles'
import { navItems } from '@/lib/nav'
import { trackedProjects } from '@/lib/stats/projects.mjs'

/**
 * What the command palette can open, built on the server. Only the fields the
 * palette shows are passed on: the project registry also carries analytics and
 * Stripe account ids, which have no business in the browser bundle.
 */
export async function getCommands() {
  const articles = await getAllArticles()

  return [
    { group: 'Pages', label: 'Home', href: '/' },
    ...navItems.map(({ href, label }) => ({ group: 'Pages', label, href })),
    ...trackedProjects.map(({ name, url, category }) => ({
      group: 'Projects',
      label: name,
      href: url,
      category,
    })),
    ...articles.map(({ slug, title }) => ({
      group: 'Articles',
      label: title,
      href: `/articles/${slug}`,
    })),
  ]
}
