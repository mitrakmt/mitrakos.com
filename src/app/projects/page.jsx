import Image from 'next/image'

import { CategoryLabel } from '@/components/Category'
import { ExternalIcon } from '@/components/Icons'
import { ProjectGrid } from '@/components/ProjectGrid'
import { SimpleLayout } from '@/components/SimpleLayout'
import { Sparkline } from '@/components/stats/Sparkline'
import { formatNumber, getStats } from '@/lib/stats'
import { pageMetadata } from '@/lib/site'
import logoHigglo from '@/images/logos/higglo_digital.jpg'
import logoInitjs from '@/images/logos/initjs.png'
import logoWanderlust from '@/images/logos/wanderlustapp.jpg'
import logoWebdesign from '@/images/logos/webdesignawards.avif'
import logonomads from '@/images/logos/nomads.png'
import logoenhl from '@/images/logos/enhl.png'
import logoOrthodoxChristianity101 from '@/images/logos/oc101.avif'
import logoDoubletap from '@/images/logos/doubletap.png'
import shotOpenBenchHockey from '@/images/projects/open-bench-hockey.webp'
import shotDoubletap from '@/images/projects/doubletap-consulting.webp'
import shotLandEarly from '@/images/projects/landearly.webp'
import shotSleepRank from '@/images/projects/sleeprank.webp'
import shotCadenceAba from '@/images/projects/cadence-aba.webp'
import shotOutlinkAi from '@/images/projects/outlink-ai.webp'
import shotPrintClubSociety from '@/images/projects/print-club-society.webp'
import shotVerdacert from '@/images/projects/verdacert.webp'
import shotHabeo from '@/images/projects/habeo.webp'
import shotCasework from '@/images/projects/casework.webp'
import shotHireaiscore from '@/images/projects/hireaiscore.webp'
import shotEliteHockeyHq from '@/images/projects/elite-hockey-hq.webp'
import shotHigglo from '@/images/projects/higglo-digital.webp'
import shotWanderlust from '@/images/projects/wanderlust-app.webp'
import shotWebdesign from '@/images/projects/web-design-awards.webp'
import shotEnhl from '@/images/projects/enhl.webp'
import shotOrthodoxChristianity101 from '@/images/projects/orthodox-christianity-101.webp'
import shotInitjs from '@/images/projects/initjs.webp'

const projects = [
  {
    name: 'Open Bench Hockey',
    description:
      'Independent, sourced numbers for US Tier III junior and lower-league European hockey — what a season costs, what imports are paid, and where players go next.',
    link: {
      href: 'https://www.openbenchhockey.com',
      label: 'openbenchhockey.com',
    },
    screenshot: shotOpenBenchHockey,
    logo: null,
  },
  {
    name: 'Doubletap Consulting',
    description:
      'A full-funnel marketing agency for the gaming industry — SEO, GEO, paid ads, CRO, and web for studios, esports orgs, and gaming SaaS.',
    link: {
      href: 'https://www.doubletap.consulting',
      label: 'doubletap.consulting',
    },
    screenshot: shotDoubletap,
    logo: logoDoubletap,
  },
  {
    name: 'LandEarly',
    description:
      'Finds roles that fit you, tailors your resume and cover letter to each one, and applies for you — by swipe or on autopilot.',
    link: { href: 'https://www.landearly.com', label: 'landearly.com' },
    screenshot: shotLandEarly,
    logo: null,
  },
  {
    name: 'SleepRank',
    description:
      'Hotels rated for sleep, city by city — scored on what’s outside the window at night, with the room to ask for. New York comes first.',
    link: { href: 'https://sleeprankings.com', label: 'sleeprankings.com' },
    screenshot: shotSleepRank,
    logo: null,
  },
  {
    name: 'Cadence ABA',
    description:
      'Voice-first data collection for ABA therapy — run the session out loud, and Cadence records each trial and drafts the note to sign.',
    link: { href: 'https://www.cadenceaba.com', label: 'cadenceaba.com' },
    screenshot: shotCadenceAba,
    logo: null,
  },
  {
    name: 'Outlink AI',
    description:
      'AI-native link building — finds the sites worth a link, pitches each one from your own inbox, and verifies the link went live.',
    link: { href: 'https://www.outlinkai.com', label: 'outlinkai.com' },
    screenshot: shotOutlinkAi,
    logo: null,
  },
  {
    name: 'Print Club Society',
    description:
      'A curated directory of the world’s print clubs — riso studios, archival photography, and collectible editions in one library.',
    link: {
      href: 'https://www.printclubsociety.com',
      label: 'printclubsociety.com',
    },
    screenshot: shotPrintClubSociety,
    logo: null,
  },
  {
    name: 'Verdacert',
    description:
      'Certified document translation — Arabic, Farsi, Urdu and more, native-speaker reviewed and delivered in 24 hours.',
    link: { href: 'https://www.verdacert.com', label: 'verdacert.com' },
    screenshot: shotVerdacert,
    logo: null,
  },
  {
    name: 'Habeo',
    description:
      'The IT asset system of record for higher education — built to replace ServiceNow ITAM at universities.',
    link: { href: 'https://www.usehabeo.com', label: 'usehabeo.com' },
    screenshot: shotHabeo,
    logo: null,
  },
  {
    name: 'Casework',
    description:
      'EU AI Act conformity files, risk assessments, and Article 9 documentation for teams shipping hiring AI.',
    link: { href: 'https://www.getcasework.com', label: 'getcasework.com' },
    screenshot: shotCasework,
    logo: null,
  },
  {
    name: 'HireAIScore',
    description:
      'Independent scoring of AI hiring vendors against the regulations they have to answer to. No paid placement.',
    link: { href: 'https://www.hireaiscore.com', label: 'hireaiscore.com' },
    screenshot: shotHireaiscore,
    logo: null,
  },
  {
    name: 'Elite Hockey HQ',
    description:
      '52-week periodized training programs, pro-built workouts, and daily readiness for hockey players.',
    link: { href: 'https://www.elitehockeyhq.com', label: 'elitehockeyhq.com' },
    screenshot: shotEliteHockeyHq,
    logo: null,
  },
  {
    name: 'Higglo Digital',
    description:
      'An integrated growth engine — SEO, GEO, CRO, and web — wired into one system for ABA and behavioral health.',
    link: { href: 'https://www.higglo.io', label: 'higglo.io' },
    screenshot: shotHigglo,
    logo: logoHigglo,
  },
  {
    name: 'Wanderlust App',
    description:
      'Plan a trip on real city data, live it offline on the ground, and turn it into something worth sharing.',
    link: { href: 'https://www.wanderlustapp.io', label: 'wanderlustapp.io' },
    screenshot: shotWanderlust,
    logo: logoWanderlust,
  },
  {
    name: 'Web Design Awards',
    description:
      'An editorially-curated index of the web’s best work, judged every cycle by working designers since 2014.',
    link: {
      href: 'https://www.webdesignawards.io',
      label: 'webdesignawards.io',
    },
    screenshot: shotWebdesign,
    logo: logoWebdesign,
  },
  {
    name: 'Nomads Ice Hockey',
    description: 'The first ice hockey team in Egypt.',
    link: {
      href: 'https://www.nomadsicehockey.com',
      label: 'nomadsicehockey.com',
    },
    // nomadsicehockey.com no longer resolves, so there is no live page to
    // capture — the card falls back to the logo lockup.
    screenshot: null,
    logo: logonomads,
  },
  {
    name: 'Egyptian Hockey League (EHL)',
    description: 'The first ice hockey league in Egypt.',
    link: {
      href: 'https://www.egyptianhockeyleague.com',
      label: 'egyptianhockeyleague.com',
    },
    screenshot: shotEnhl,
    logo: logoenhl,
  },
  {
    name: 'Orthodox Christianity 101',
    description: 'Teaching the basics of Orthodox Christianity for beginners.',
    link: {
      href: 'https://www.orthodoxchristianity101.com',
      label: 'orthodoxchristianity101.com',
    },
    screenshot: shotOrthodoxChristianity101,
    logo: logoOrthodoxChristianity101,
  },
  {
    name: 'InitJS',
    description: 'Teaching JavaScript to over 400,000 readers.',
    link: { href: 'https://www.initjs.org', label: 'initjs.org' },
    screenshot: shotInitjs,
    logo: logoInitjs,
  },
]

function ProjectCard({ project, stats, priority = false }) {
  const visitors = stats?.lifetime?.users

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-raised ring-1 ring-line transition duration-200 group-hover:ring-2 group-hover:ring-signal">
        {project.screenshot ? (
          <Image
            src={project.screenshot}
            alt={`Landing page of ${project.name}`}
            placeholder="blur"
            priority={priority}
            sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {project.logo ? (
              <Image
                src={project.logo}
                alt=""
                className="h-20 w-20 rounded-full object-cover"
                unoptimized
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
            // The first row is above the fold on desktop — eager-load it so the
            // screenshot is the LCP element rather than a blur placeholder.
            card: (
              <ProjectCard
                project={project}
                stats={projectStats}
                priority={index < 3}
              />
            ),
          }
        })}
      />
    </SimpleLayout>
  )
}
