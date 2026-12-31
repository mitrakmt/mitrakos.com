const typographyPlugin = require('@tailwindcss/typography')
const plugin = require('tailwindcss/plugin')

const typographyStyles = require('./typography')

// Every colour is a CSS variable holding an `r g b` triple, defined once per
// theme in src/styles/tailwind.css. Components name the role (`text-muted`)
// and never need a `dark:` variant.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx,mdx}', './mdx-components.jsx'],
  darkMode: 'selector',
  plugins: [
    typographyPlugin,
    // The scroll-driven scene in src/components/dots/CrowdFlight.jsx. It needs
    // scripting, motion the visitor hasn't turned down, and room to fly in.
    plugin(({ addVariant }) =>
      addVariant(
        'flight',
        '@media (scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 32rem)',
      ),
    ),
  ],
  theme: {
    fontSize: {
      xs: ['0.8125rem', { lineHeight: '1.25rem' }],
      sm: ['0.9375rem', { lineHeight: '1.5rem' }],
      base: ['1.0625rem', { lineHeight: '1.75rem' }],
      lg: ['1.1875rem', { lineHeight: '1.875rem' }],
      xl: ['1.375rem', { lineHeight: '1.875rem' }],
      '2xl': ['1.625rem', { lineHeight: '2rem' }],
      '3xl': ['2rem', { lineHeight: '2.375rem' }],
      '4xl': ['2.5rem', { lineHeight: '2.75rem' }],
      '5xl': ['3.25rem', { lineHeight: '3.5rem' }],
      '6xl': ['4rem', { lineHeight: '4.125rem' }],
    },
    extend: {
      colors: {
        ground: token('ground'),
        surface: token('surface'),
        raised: token('raised'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        faint: token('faint'),
        signal: token('signal'),
        // Project categories, and nothing else. Checked as a set for contrast
        // and colour-blind separation. On the dark ground amber and coral are
        // close for red-blind readers, so a category is always named in text too.
        product: token('cat-product'),
        content: token('cat-content'),
        agency: token('cat-agency'),
        community: token('cat-community'),
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        page: '74rem',
      },
    },
    typography: typographyStyles,
  },
}
