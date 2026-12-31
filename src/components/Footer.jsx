import Link from 'next/link'

import { Container } from '@/components/Container'
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from '@/components/SocialIcons'
import { navItems } from '@/lib/nav'

const socials = [
  { href: 'https://x.com/mike_mitrakos', label: 'X', icon: XIcon },
  {
    href: 'https://www.instagram.com/mike_mitrakos/',
    label: 'Instagram',
    icon: InstagramIcon,
  },
  { href: 'https://github.com/mitrakmt', label: 'GitHub', icon: GitHubIcon },
  {
    href: 'https://www.linkedin.com/in/mitrakos/',
    label: 'LinkedIn',
    icon: LinkedInIcon,
  },
]

const awardsProfileUrl = 'https://www.webdesignawards.io/nominees/mitrakos?ref=badge'

const awards = [
  {
    img: 'https://www.webdesignawards.io/badges/2024/winner_2024.webp',
    alt: 'Web Design Award Winner – Web Design Awards',
    title:
      'Awarded by Web Design Awards · Winner 2024 — view full award profile on Web Design Awards',
    issuer: 'Awarded by Web Design Awards',
    name: 'Winner 2024',
  },
  {
    img: 'https://www.webdesignawards.io/badges/2025/winner_2025.webp',
    alt: 'Winner – Web Design Awards',
    title:
      'Awarded by Web Design Awards · Winner — view full award profile on Web Design Awards',
    issuer: 'Awarded by Web Design Awards',
    name: 'Winner',
  },
  {
    img: 'https://www.webdesignawards.io/badges/2026/best_of_software-development_2026.webp',
    alt: 'Best of Software Development 2026 – Web Design Awards',
    title:
      'Recognized by Web Design Awards · Best of Software Development 2026 – Web Design Awards — view full award profile on Web Design Awards',
    issuer: 'Recognized by Web Design Awards',
    name: 'Best of Software Development 2026',
  },
  {
    img: 'https://www.webdesignawards.io/badges/2026/best_of_portfolio_2026.webp',
    alt: 'Best of Portfolio 2026 – Web Design Awards',
    title:
      'Recognized by Web Design Awards · Best of Portfolio 2026 – Web Design Awards — view full award profile on Web Design Awards',
    issuer: 'Recognized by Web Design Awards',
    name: 'Best of Portfolio 2026',
  },
  {
    img: 'https://www.webdesignawards.io/badges/2026/best_of_creative-studio_2026.webp',
    alt: 'Best of Creative Studio 2026 – Web Design Awards',
    title:
      'Recognized by Web Design Awards · Best of Creative Studio 2026 – Web Design Awards — view full award profile on Web Design Awards',
    issuer: 'Recognized by Web Design Awards',
    name: 'Best of Creative Studio 2026',
  },
]

function Awards() {
  return (
    <section aria-labelledby="recognition">
      <h2 id="recognition" className="type-wide text-lg font-semibold text-ink">
        Recognition
      </h2>
      <ul
        role="list"
        className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        {awards.map((award) => (
          <li key={award.img}>
            <a
              href={awardsProfileUrl}
              target="_blank"
              rel="noopener"
              title={award.title}
              className="group flex h-full items-center gap-4 lg:flex-col lg:items-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={award.img}
                alt={award.alt}
                width={80}
                height={80}
                loading="lazy"
                className="h-16 w-16 flex-none lg:h-20 lg:w-20"
              />
              <span className="flex flex-col">
                <strong className="text-sm font-semibold text-ink transition-colors duration-150 group-hover:text-signal">
                  {award.name}
                </strong>
                <span className="text-xs text-faint">{award.issuer}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="mt-28 border-t border-line pb-12 pt-14 sm:mt-36">
      <Container>
        <Awards />
        <div className="mt-14 flex flex-col gap-8 border-t border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 text-sm">
              {navItems.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex h-9 items-center text-muted transition-colors duration-150 hover:text-signal"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <ul className="-ml-2 flex">
              {socials.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-faint transition-colors duration-150 hover:bg-raised hover:text-ink"
                  >
                    <Icon className="h-5 w-5 fill-current" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-faint">
              &copy; {new Date().getFullYear()} Michael Mitrakos. All rights
              reserved.
            </p>
          </div>
        </div>
      </Container>
    </footer>
  )
}
