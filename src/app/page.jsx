import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Container } from '@/components/Container'
import { DownloadIcon } from '@/components/Icons'
import { PhotoStrip } from '@/components/PhotoStrip'
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from '@/components/SocialIcons'
import { WorkTimeline } from '@/components/WorkTimeline'
import { CrowdFlight } from '@/components/dots/CrowdFlight'
import { VisitorField } from '@/components/dots/VisitorField'
import { TractionSection } from '@/components/stats/TractionSection'
import { getAllArticles } from '@/lib/articles'
import { projects as projectList } from '@/lib/projectList'
import { alternateTypes, homeUrl, siteName, siteTitle } from '@/lib/site'
import { formatDate } from '@/lib/formatDate'
import { formatMonth, getStats } from '@/lib/stats'

// Matches /stats so the traction numbers on both pages refresh together.
export const revalidate = 3600

const description =
  'US-based senior software engineer and tech lead. Ten years leading teams to build high-quality web applications — see the work and the real numbers.'

export const metadata = {
  // The root page shares a route segment with the root layout, so the layout's
  // `title.template` never applies here — this title has to carry the brand
  // itself. It previously read just "Home".
  title: siteTitle,
  description,
  // `canonical: null` suppresses the resolver's own tag so the hand-rendered
  // one below is the only canonical on the page. See the note there.
  alternates: {
    canonical: null,
    types: alternateTypes,
  },
  // Declared here (which replaces the root layout's `openGraph` wholesale)
  // purely to omit `url` — Next drops og:url entirely when it's absent, so the
  // hand-rendered tag below is the only one. `images` is deliberately left out
  // so the file convention in src/app/opengraph-image.jsx still applies.
  openGraph: {
    type: 'website',
    title: siteTitle,
    description,
    siteName,
    locale: 'en_US',
  },
}

function SocialLink({ icon: Icon, ...props }) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-11 w-11 items-center justify-center rounded-lg text-faint transition-colors duration-150 hover:bg-raised hover:text-ink"
      {...props}
    >
      <Icon className="h-5 w-5 fill-current" />
    </a>
  )
}

async function Hero() {
  const stats = await getStats()
  // Only projects with a lifetime figure can be drawn; the rest are on /stats.
  const measured = stats.projects.filter(
    (project) => project.lifetime?.users > 0,
  )

  return (
    <Container className="overflow-hidden pt-12 sm:pt-16 lg:pt-20">
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h1 className="type-wide text-balance text-4xl font-semibold tracking-tight text-ink sm:text-5xl xl:text-6xl">
            Software designer, founder, and world traveler.
          </h1>
          <p className="mt-6 max-w-xl text-base text-muted sm:text-lg">
            I’m Michael, a full-stack senior software engineer and tech lead from
            the US. For the past 10 years I’ve been leading teams to build
            high-quality web applications.
          </p>
          <p className="mt-4 max-w-xl text-base text-faint">
            Translation: I was shipping enterprise-grade software back when “vibe
            coding” still meant good headphones — not a good prompt.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="/projects">See the projects</Button>
            <Button href="/resume.pdf" target="_blank" variant="secondary">
              <DownloadIcon className="h-4 w-4" />
              Download CV
            </Button>
          </div>
          <div className="-ml-3 mt-6 flex">
            <SocialLink
              href="https://x.com/mike_mitrakos"
              aria-label="Follow on X"
              icon={XIcon}
            />
            <SocialLink
              href="https://www.instagram.com/mike_mitrakos/"
              aria-label="Follow on Instagram"
              icon={InstagramIcon}
            />
            <SocialLink
              href="https://github.com/mitrakmt"
              aria-label="Follow on GitHub"
              icon={GitHubIcon}
            />
            <SocialLink
              href="https://www.linkedin.com/in/mitrakos/"
              aria-label="Follow on LinkedIn"
              icon={LinkedInIcon}
            />
          </div>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <VisitorField
            projects={measured.map((project) => ({
              id: project.id,
              name: project.name,
              url: project.url,
              category: project.category,
              users: project.lifetime.users,
              // Months after a tag broke are withheld here as on /stats.
              monthly: stats.months.map((_, index) =>
                project.gapped && index >= project.gapFrom
                  ? 0
                  : (project.monthly[index] ?? 0),
              ),
            }))}
            months={stats.monthlySeries.map(({ month, users }) => ({
              id: month,
              label: formatMonth(month),
              short: formatMonth(month, { short: true }),
              users,
            }))}
            totalUsers={stats.totals.lifetimeUsers}
          />
        </div>
      </div>
    </Container>
  )
}

// How many projects the flight stops at. Each one is most of a screen's scroll.
const FLIGHT_STOPS = 8

async function Crowds() {
  const stats = await getStats()
  const listed = new Map(projectList.map((project) => [project.name, project]))

  const biggest = stats.projects
    .filter(
      ({ name, lifetime }) =>
        lifetime?.users > 0 && listed.get(name)?.screenshot,
    )
    .sort((a, b) => b.lifetime.users - a.lifetime.users)
    .slice(0, FLIGHT_STOPS)
    .reverse()

  return (
    <CrowdFlight
      skipTo={{ id: 'work', label: 'my work history' }}
      projects={biggest.map((project) => ({
        id: project.id,
        name: project.name,
        description: project.description,
        category: project.category,
        users: project.lifetime.users,
        url: listed.get(project.name).link.href,
        label: listed.get(project.name).link.label,
        image: listed.get(project.name).screenshot,
      }))}
    />
  )
}

function Article({ article }) {
  return (
    <Card as="article">
      <Card.Title as="h3" href={`/articles/${article.slug}`}>
        {article.title}
      </Card.Title>
      <Card.Eyebrow as="time" dateTime={article.date}>
        {formatDate(article.date)}
      </Card.Eyebrow>
      <Card.Description>{article.description}</Card.Description>
    </Card>
  )
}

function Newsletter() {
  return (
    <form
      action="/thank-you"
      className="rounded-xl bg-surface p-6 ring-1 ring-line sm:p-8"
    >
      <h2 className="type-wide text-xl font-semibold text-ink">
        Stay up to date
      </h2>
      <p className="mt-2 text-sm text-muted">
        Get notified when I publish something new, and unsubscribe at any time.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          placeholder="Email address"
          aria-label="Email address"
          autoComplete="email"
          required
          className="h-11 min-w-0 flex-auto appearance-none rounded-lg border border-line bg-ground px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-faint hover:border-faint/60 focus:border-signal focus:outline-none focus:ring-4 focus:ring-signal/15 sm:text-sm"
        />
        <Button type="submit">Join</Button>
      </div>
    </form>
  )
}

export default async function Home() {
  let articles = (await getAllArticles()).slice(0, 4)

  return (
    <>
      {/*
        Rendered by hand rather than through the metadata API. Next's resolver
        collapses any root-path URL to the bare origin, so `canonical: '/'`
        emits `https://www.mitrakos.com` while crawlers fetch
        `https://www.mitrakos.com/`. The two are the same resource per RFC 3986
        and Google normalises them, but SEO auditors compare the strings and
        report the homepage as "Not indexable". These bypass that collapse and
        match the sitemap's homepage <loc>. Do not move them back into the
        `metadata` export — `alternates.canonical` is set to `null` there so
        these stay the only canonical/og:url tags on the page.
      */}
      <link rel="canonical" href={homeUrl} />
      <meta property="og:url" content={homeUrl} />
      <Hero />
      <PhotoStrip />
      <TractionSection />
      <Crowds />
      <WorkTimeline />
      <Container className="mt-28 sm:mt-36">
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-12">
          <section aria-labelledby="writing" className="lg:col-span-7">
            <h2
              id="writing"
              className="type-wide text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
            >
              Writing
            </h2>
            <div className="mt-8 space-y-10">
              {articles.map((article) => (
                <Article key={article.slug} article={article} />
              ))}
            </div>
          </section>
          <div className="lg:col-span-5">
            <Newsletter />
          </div>
        </div>
      </Container>
    </>
  )
}
