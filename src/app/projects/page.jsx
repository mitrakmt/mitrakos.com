import Image from 'next/image'

import { CategoryLabel } from '@/components/Category'
import { ExternalIcon } from '@/components/Icons'
import { ProjectGrid } from '@/components/ProjectGrid'
import { SimpleLayout } from '@/components/SimpleLayout'
import { Sparkline } from '@/components/stats/Sparkline'
import { formatNumber, getStats } from '@/lib/stats'
import { projects } from '@/lib/projectList'
import { pageMetadata } from '@/lib/site'

function ProjectCard({ project, stats, index }) {
  const visitors = stats?.lifetime?.users

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-raised ring-1 ring-line transition duration-200 group-hover:ring-2 group-hover:ring-signal">
        {project.screenshot ? (
          <Image
            src={project.screenshot}
            alt={`Landing page of ${project.name}`}
            placeholder="blur"
            // The first row is above the fold on desktop, so none of it waits for
            // scrolling. Only the first card is on a phone's first screen, where
            // preloading all three would hold up the one that shows.
            priority={index === 0}
            loading={index === 1 || index === 2 ? 'eager' : undefined}
            sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, calc(100vw - 2.5rem)"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {project.logo ? (
              <Image
                src={project.logo}
                alt=""
                sizes="5rem"
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : null}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">
          <a
            href={project.link.href}
            className="transition-colors duration-150 after:absolute after:inset-0 after:rounded-xl group-hover:text-signal"
          >
            {project.name}
          </a>
        </h2>
        {stats?.category && <CategoryLabel category={stats.category} />}
      </div>
      <p className="mt-1 text-sm text-muted">{project.description}</p>

      <div className="mt-auto flex items-end justify-between gap-4 pt-4 text-xs text-faint">
        <span className="inline-flex min-w-0 items-center gap-1 transition-colors duration-150 group-hover:text-signal">
          <span className="truncate">{project.link.label}</span>
          <ExternalIcon className="h-3.5 w-3.5 flex-none" />
        </span>
        {visitors > 0 && (
          <span className="flex flex-none items-end gap-2.5">
            <Sparkline
              data={stats.reliable}
              dormant={stats.dormant || stats.gapped}
              className="h-5 w-14"
            />
            <span className="tabular-nums">
              {formatNumber(visitors)} visitors
            </span>
          </span>
        )}
      </div>
    </article>
  )
}

export const metadata = pageMetadata({
  title: 'Selected Projects',
  description:
    'Selected work by Michael Mitrakos — web apps and startup products including Print Club Society, Verdacert, Habeo, Casework, and HireAIScore.',
  path: '/projects',
})

// The cards carry the same figures as /stats, so they refresh together.
export const revalidate = 3600

export default async function Projects() {
  const stats = await getStats()
  const statsByName = new Map(
    stats.projects.map((project) => [project.name, project]),
  )

  return (
    <SimpleLayout
      title="My Projects: Things I’ve made trying to put my dent in the universe."
      intro="I’ve worked on tons of little projects over the years but these are the ones that I’m most proud of. If you see something that piques your interest, check out the project and get in touch if you have ideas for how it can be improved."
    >
      <ProjectGrid
        items={projects.map((project, index) => {
          const projectStats = statsByName.get(project.name)
          return {
            id: project.name,
            category: projectStats?.category,
            card: (
              <ProjectCard
                project={project}
                stats={projectStats}
                index={index}
              />
            ),
          }
        })}
      />
    </SimpleLayout>
  )
}
