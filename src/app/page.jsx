import Image from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'

import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Container } from '@/components/Container'
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from '@/components/SocialIcons'
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
  Magnetic,
  TiltCard,
  SpotlightCard,
  AnimatedHeadline,
  AuroraGlow,
  ScrollProgress,
} from '@/components/animations'
import { TractionSection } from '@/components/stats/TractionSection'
import logoHigglo from '@/images/logos/higglo_digital.jpg'
import logoDoubletap from '@/images/logos/doubletap.png'
import logoLively from '@/images/logos/livelyvideo.png'
import logoItalic from '@/images/logos/italic.png'
import logoVerys from '@/images/logos/verys.jpg'
import image1 from '@/images/photos/image-1.jpg'
import image2 from '@/images/photos/image-2.jpg'
import image3 from '@/images/photos/image-3.jpg'
import image4 from '@/images/photos/image-4.jpg'
import image5 from '@/images/photos/image-5.jpg'
import { getAllArticles } from '@/lib/articles'
import { alternateTypes, homeUrl, siteName, siteTitle } from '@/lib/site'
import { formatDate } from '@/lib/formatDate'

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

function MailIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.75 7.75a3 3 0 0 1 3-3h12.5a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3v-8.5Z"
        className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-500"
      />
      <path
        d="m4 6 6.024 5.479a2.915 2.915 0 0 0 3.952 0L20 6"
        className="stroke-zinc-400 dark:stroke-zinc-500"
      />
    </svg>
  )
}

function BriefcaseIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.75 9.75a3 3 0 0 1 3-3h12.5a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3v-8.5Z"
        className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-500"
      />
      <path
        d="M3 14.25h6.249c.484 0 .952-.002 1.316.319l.777.682a.996.996 0 0 0 1.316 0l.777-.682c.364-.32.832-.319 1.316-.319H21M8.75 6.5V4.75a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2V6.5"
        className="stroke-zinc-400 dark:stroke-zinc-500"
      />
    </svg>
  )
}

function ArrowDownIcon(props) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4.75 8.75 8 12.25m0 0 3.25-3.5M8 12.25v-8.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Article({ article }) {
  return (
    <SpotlightCard overlay border={false} className="rounded-3xl">
      <Card as="article">
        <Card.Title href={`/articles/${article.slug}`}>
          {article.title}
        </Card.Title>
        <Card.Eyebrow as="time" dateTime={article.date} decorate>
          {formatDate(article.date)}
        </Card.Eyebrow>
        <Card.Description>{article.description}</Card.Description>
        <Card.Cta>Read article</Card.Cta>
      </Card>
    </SpotlightCard>
  )
}

function SocialLink({ icon: Icon, ...props }) {
  if (props.target === '_blank' && !props.rel) {
    props.rel = 'noopener noreferrer'
  }
  return (
    <Magnetic className="inline-flex" strength={0.5}>
      <Link className="group -m-1 block p-1" {...props}>
        <Icon className="h-6 w-6 fill-zinc-500 transition-all duration-200 group-hover:scale-110 group-hover:fill-teal-500 dark:fill-zinc-400 dark:group-hover:fill-teal-400" />
      </Link>
    </Magnetic>
  )
}

function Newsletter() {
  return (
    <FadeIn direction="fade-up" delay={0.1}>
      <SpotlightCard
        as="form"
        action="/thank-you"
        className="rounded-2xl border border-zinc-100 p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-zinc-800/5 dark:border-zinc-700/40 dark:hover:shadow-white/5"
      >
        <h2 className="flex text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <MailIcon className="h-6 w-6 flex-none" />
          <span className="ml-3">Stay up to date</span>
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Get notified when I publish something new, and unsubscribe at any time.
        </p>
        <div className="mt-6 flex">
          <input
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            required
            className="min-w-0 flex-auto appearance-none rounded-md border border-zinc-900/10 bg-white px-3 py-[calc(theme(spacing.2)-1px)] shadow-md shadow-zinc-800/5 placeholder:text-zinc-400 transition-all duration-200 focus:border-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:shadow-lg sm:text-sm dark:border-zinc-700 dark:bg-zinc-700/[0.15] dark:text-zinc-200 dark:placeholder:text-zinc-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/10"
          />
          <Magnetic className="ml-4 flex flex-none" strength={0.3}>
            <Button type="submit">Join</Button>
          </Magnetic>
        </div>
      </SpotlightCard>
    </FadeIn>
  )
}

function Role({ role }) {
  let startLabel =
    typeof role.start === 'string' ? role.start : role.start.label
  let startDate =
    typeof role.start === 'string' ? role.start : role.start.dateTime

  let endLabel = typeof role.end === 'string' ? role.end : role.end.label
  let endDate = typeof role.end === 'string' ? role.end : role.end.dateTime

  return (
    <li className="flex gap-4 transition-transform duration-200 hover:translate-x-1">
      <div className="relative mt-1 flex h-10 w-10 flex-none items-center justify-center rounded-full shadow-md shadow-zinc-800/5 ring-1 ring-zinc-900/5 transition-shadow duration-200 hover:shadow-lg dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0">
        <Image src={role.logo} alt="" className="h-7 w-7 rounded-full" unoptimized />
      </div>
      <dl className="flex flex-auto flex-wrap gap-x-2">
        <dt className="sr-only">Company</dt>
        <dd className="w-full flex-none text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {role.company}
        </dd>
        <dt className="sr-only">Role</dt>
        <dd className="text-xs text-zinc-500 dark:text-zinc-400">
          {role.title}
        </dd>
        <dt className="sr-only">Date</dt>
        <dd
          className="ml-auto text-xs text-zinc-400 dark:text-zinc-500"
          aria-label={`${startLabel} until ${endLabel}`}
        >
          <time dateTime={startDate}>{startLabel}</time>{' '}
          <span aria-hidden="true">—</span>{' '}
          <time dateTime={endDate}>{endLabel}</time>
        </dd>
      </dl>
    </li>
  )
}

function Resume() {
  let resume = [
    {
      company: 'Doubletap Consulting',
      title: 'Founder',
      logo: logoDoubletap,
      start: '2026',
      end: 'Present',
    },
    {
      company: 'Higglo Digital',
      title: 'Founder & CEO',
      logo: logoHigglo,
      start: '2023',
      end: 'Present',
    },
    {
      company: 'Lively Video',
      title: 'Senior Software Engineer',
      logo: logoLively,
      start: '2018',
      end: "2025"
    },
    {
      company: 'Italic',
      title: 'UI & Payments Tech Lead',
      logo: logoItalic,
      start: '2020',
      end: "2021"
    },
    {
      company: 'Verys',
      title: 'Senior Software Engineer',
      logo: logoVerys,
      start: '2015',
      end: '2018',
    },
  ]

  return (
    <FadeIn direction="fade-up" delay={0.2}>
      <SpotlightCard className="rounded-2xl border border-zinc-100 p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-zinc-800/5 dark:border-zinc-700/40 dark:hover:shadow-white/5">
        <h2 className="flex text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <BriefcaseIcon className="h-6 w-6 flex-none" />
          <span className="ml-3">Work</span>
        </h2>
        <ol className="mt-6 space-y-4">
          {resume.map((role, roleIndex) => (
            <Role key={roleIndex} role={role} />
          ))}
        </ol>
        <Button href="/resume.pdf" target="_blank" variant="secondary" className="group mt-6 w-full">
          Download CV
          <ArrowDownIcon className="h-4 w-4 stroke-zinc-400 transition-transform duration-200 group-hover:translate-y-0.5 group-active:stroke-zinc-600 dark:group-hover:stroke-zinc-50 dark:group-active:stroke-zinc-50" />
        </Button>
      </SpotlightCard>
    </FadeIn>
  )
}

function Photos() {
  let rotations = ['rotate-2', '-rotate-2', 'rotate-2', 'rotate-2', '-rotate-2']

  return (
    <div className="mt-16 sm:mt-20">
      <div className="-my-4 flex justify-center gap-5 overflow-hidden py-4 sm:gap-8">
        {[image1, image2, image3, image4, image5].map((image, imageIndex) => (
          <FadeIn
            key={image.src}
            direction="blur-up"
            delay={imageIndex * 0.1}
            className="w-44 flex-none sm:w-72"
          >
            <div className={clsx(rotations[imageIndex % rotations.length])}>
              <TiltCard
                max={9}
                className="group relative aspect-[9/10] overflow-hidden rounded-xl bg-zinc-100 shadow-lg shadow-zinc-900/5 ring-1 ring-zinc-900/5 sm:rounded-2xl dark:bg-zinc-800 dark:shadow-black/20 dark:ring-white/10"
              >
                <Image
                  src={image}
                  alt=""
                  sizes="(min-width: 640px) 18rem, 11rem"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                />
              </TiltCard>
            </div>
          </FadeIn>
        ))}
      </div>
    </div>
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
      <ScrollProgress />
      <Container className="mt-9">
        <div className="relative isolate">
          <AuroraGlow />
          <div className="relative max-w-2xl">
            <AnimatedHeadline
              className="text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100"
              segments={[
                { text: 'Software designer, founder, and' },
                { text: 'world traveler.', gradient: true },
              ]}
            />
            <FadeIn direction="fade-up" delay={0.45} animateOnMount>
              <p className="mt-6 text-base text-zinc-600 dark:text-zinc-400">
                I’m Michael, a full-stack senior software engineer and tech lead from the US. For the past 10 years I’ve been
                leading teams to build high-quality web applications.
              </p>
            </FadeIn>
            <FadeIn direction="fade-up" delay={0.55} animateOnMount>
              <p className="mt-4 text-base text-zinc-500 dark:text-zinc-500">
                Translation: I was shipping enterprise-grade software back when
                “vibe coding” still meant good headphones — not a good prompt.
              </p>
            </FadeIn>
            <FadeIn direction="fade-up" delay={0.7} animateOnMount>
              <div className="mt-6 flex gap-6">
                <SocialLink href="https://x.com/mike_mitrakos" aria-label="Follow on X" icon={XIcon} target="_blank" />
                <SocialLink
                  href="https://www.instagram.com/mike_mitrakos/"
                  aria-label="Follow on Instagram"
                  icon={InstagramIcon}
                  target="_blank"
                />
                <SocialLink
                  href="https://github.com/mitrakmt"
                  aria-label="Follow on GitHub"
                  icon={GitHubIcon}
                  target="_blank"
                />
                <SocialLink
                  href="https://www.linkedin.com/in/mitrakos/"
                  aria-label="Follow on LinkedIn"
                  icon={LinkedInIcon}
                  target="_blank"
                />
              </div>
            </FadeIn>
          </div>
        </div>
      </Container>
      <Photos />
      <TractionSection />
      <Container className="mt-24 md:mt-28">
        <div className="mx-auto grid max-w-xl grid-cols-1 gap-y-20 lg:max-w-none lg:grid-cols-2">
          <StaggerContainer className="flex flex-col gap-16" staggerDelay={0.12}>
            {articles.map((article) => (
              <StaggerItem key={article.slug}>
                <Article article={article} />
              </StaggerItem>
            ))}
          </StaggerContainer>
          <div className="space-y-10 lg:pl-16 xl:pl-24">
            <Newsletter />
            <Resume />
          </div>
        </div>
      </Container>
    </>
  )
}
