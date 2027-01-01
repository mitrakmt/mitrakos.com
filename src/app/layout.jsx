import { Providers } from '@/app/providers'
import { Layout } from '@/components/Layout'
import localFont from 'next/font/local'
import Script from 'next/script'

import {
  alternateTypes,
  homeUrl,
  siteDescription,
  siteName,
  siteTitle,
  siteUrl,
} from '@/lib/site'

import '@/styles/tailwind.css'

// One family, Archivo, at three widths. The widths do the work a second typeface
// usually would. Google serves every weight and width as one 90 kB file; these
// are cut from it (fontTools' instancer) to what the site sets. As separate
// files each also gets a fallback sized to its own width, so headlines don't
// rewrap when the webfont arrives.
const sans = localFont({
  src: '../lib/fonts/Archivo-Sans.woff2',
  weight: '400 800',
  display: 'swap',
  variable: '--font-sans',
})
const wide = localFont({
  src: '../lib/fonts/Archivo-Wide.woff2',
  weight: '600',
  display: 'swap',
  variable: '--font-wide',
})
// Chart labels and dates, so it can wait its turn.
const narrow = localFont({
  src: '../lib/fonts/Archivo-Narrow.woff2',
  weight: '400 600',
  display: 'swap',
  variable: '--font-narrow',
  preload: false,
})

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f1f6fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1626' },
  ],
}

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: '%s - Michael Mitrakos',
    default: siteTitle,
  },
  description: siteDescription,
  keywords: [
    'Michael Mitrakos',
    'software engineer',
    'tech lead',
    'frontend engineering',
    'web development',
  ],
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    types: alternateTypes,
  },
  openGraph: {
    type: 'website',
    // Left unslashed on purpose: Next's resolver collapses any root-path URL to
    // the bare origin, so writing `homeUrl` here would be silently discarded.
    // The homepage renders its own og:url by hand — see src/app/page.jsx.
    url: siteUrl,
    title: siteTitle,
    description: siteDescription,
    siteName,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    site: '@Mike_Mitrakos',
    creator: '@Mike_Mitrakos',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
}

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: siteName,
  jobTitle: 'Senior Software Engineer and Tech Lead',
  description: siteDescription,
  // Matches the homepage canonical rendered in src/app/page.jsx.
  url: homeUrl,
  image: `${siteUrl}/opengraph-image`,
  worksFor: {
    '@type': 'Organization',
    name: 'Higglo Digital',
    url: 'https://www.higglo.io',
  },
  knowsAbout: [
    'Software Engineering',
    'Full-Stack Web Development',
    'Frontend Engineering',
    'React',
    'Next.js',
    'JavaScript',
    'Technical Leadership',
  ],
  award: [
    'Winner — Web Design Awards',
    'Best of Software Development 2026 — Web Design Awards',
    'Best of Portfolio 2026 — Web Design Awards',
    'Best of Creative Studio 2026 — Web Design Awards',
  ],
  sameAs: [
    'https://x.com/Mike_Mitrakos',
    'https://www.instagram.com/mike_mitrakos/',
    'https://github.com/mitrakmt',
    'https://www.linkedin.com/in/mitrakos',
  ],
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteName,
  // Matches the homepage canonical rendered in src/app/page.jsx.
  url: homeUrl,
  inLanguage: 'en-US',
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${wide.variable} ${narrow.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full bg-ground font-sans text-base text-ink">
        {gaMeasurementId && (
          // Passing gtag.js to <Script src> would also preload it, putting 180 kB
          // of analytics in line ahead of the fonts and the app. The page view is
          // queued straight away; the library that sends it follows once idle.
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}');
                (window.requestIdleCallback || setTimeout)(function () {
                  var script = document.createElement('script');
                  script.async = true;
                  script.src = 'https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}';
                  document.head.appendChild(script);
                }, window.requestIdleCallback ? { timeout: 2000 } : 200);
              `,
            }}
          />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  )
}
