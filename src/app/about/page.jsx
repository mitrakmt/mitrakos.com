import Image from 'next/image'

import { Container } from '@/components/Container'
import { CopyButton } from '@/components/CopyButton'
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from '@/components/SocialIcons'
import portraitImage from '@/images/portrait.jpg'
import { pageMetadata } from '@/lib/site'

const links = [
  {
    href: 'https://x.com/Mike_Mitrakos',
    label: 'Follow on X',
    icon: XIcon,
  },
  {
    href: 'https://www.instagram.com/mike_mitrakos/',
    label: 'Follow on Instagram',
    icon: InstagramIcon,
  },
  {
    href: 'https://github.com/mitrakmt',
    label: 'Follow on GitHub',
    icon: GitHubIcon,
  },
  {
    href: 'https://www.linkedin.com/in/mitrakos',
    label: 'Follow on LinkedIn',
    icon: LinkedInIcon,
  },
]

const email = 'mike@higglo.io'

export const metadata = pageMetadata({
  title: 'About',
  description:
    'Michael Mitrakos is a US-based senior software engineer and tech lead — ten years building for the web, leading teams, and shipping product.',
  path: '/about',
})

export default function About() {
  return (
    <Container className="pt-14 sm:pt-24">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="type-wide text-balance text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            I’m Michael Mitrakos. I’m a{' '}
            <span className="whitespace-nowrap">US-based</span> software engineer
            who loves building for the web.
          </h1>
          <div className="mt-8 max-w-2xl space-y-5 text-base text-muted sm:text-lg">
            <p>
              Hi, I’m Michael Mitrakos, a software engineer based in the United
              States. I’ve spent my career building products for startups and
              agencies, always chasing elegant solutions to real problems.
            </p>
            <p>
              My passion lies in frontend engineering—turning ideas into
              delightful experiences in the browser. I love working with modern
              frameworks and crafting interfaces that feel just right.
            </p>
            <p>
              I’m equally excited about leading and growing engineering teams.
              Mentoring developers, fostering collaboration, and guiding
              projects from concept to launch energize me every day.
            </p>
            <p>
              I’m driven by the belief that great software is built by teams who
              care about the craft, and I’m always looking for new challenges to
              tackle together.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <Image
            src={portraitImage}
            alt="Michael Mitrakos"
            priority
            sizes="(min-width: 1024px) 28rem, 100vw"
            className="aspect-[4/5] w-full max-w-md rounded-xl bg-raised object-cover lg:max-w-none"
          />
          <div className="mt-6 flex items-center justify-between gap-4 border-b border-line pb-4">
            <a
              href={`mailto:${email}`}
              className="text-base font-semibold text-ink transition-colors duration-150 hover:text-signal"
            >
              {email}
            </a>
            <CopyButton
              text={email}
              label="Copy email"
              className="text-muted ring-1 ring-inset ring-line hover:bg-raised hover:text-ink"
            />
          </div>
          <ul className="mt-2 grid sm:grid-cols-2">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 py-2.5 text-sm text-muted transition-colors duration-150 hover:text-ink"
                >
                  <Icon className="h-5 w-5 flex-none fill-faint transition-colors duration-150 group-hover:fill-signal" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  )
}
