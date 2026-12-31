'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import clsx from 'clsx'

import { Container } from '@/components/Container'
import { CloseIcon, MenuIcon, SearchIcon, ThemeIcon } from '@/components/Icons'
import { useToggleTheme } from '@/components/useToggleTheme'
import avatarImage from '@/images/avatar.jpg'
import { navItems } from '@/lib/nav'

// The palette, and the article archive it searches, load on first use.
const loadPalette = () => import('@/components/CommandPalette')
const CommandPalette = dynamic(loadPalette, { ssr: false })

// Nested pages (an article, say) keep their section lit.
function useIsActive(href) {
  let pathname = usePathname()
  return pathname === href || pathname.startsWith(`${href}/`)
}

const iconButton =
  'flex h-10 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-raised hover:text-ink'

function NavItem({ href, label }) {
  let isActive = useIsActive(href)

  return (
    <li>
      <Link
        href={href}
        aria-current={isActive ? 'page' : undefined}
        className={clsx(
          'relative flex h-16 items-center px-3 text-sm transition-colors duration-150',
          'after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:origin-left after:bg-signal after:transition-transform after:duration-200',
          isActive
            ? 'font-semibold text-ink after:scale-x-100'
            : 'text-muted after:scale-x-0 hover:text-ink',
        )}
      >
        {label}
      </Link>
    </li>
  )
}

function MobileNavItem({ href, label }) {
  let isActive = useIsActive(href)

  return (
    <li>
      <PopoverButton
        as={Link}
        href={href}
        aria-current={isActive ? 'page' : undefined}
        className={clsx(
          'type-wide flex items-center justify-between py-3 text-xl font-semibold',
          isActive ? 'text-signal' : 'text-ink',
        )}
      >
        {label}
      </PopoverButton>
    </li>
  )
}

function MobileNavigation() {
  return (
    <Popover className="lg:hidden">
      <PopoverButton
        className={clsx(iconButton, 'group w-10')}
        aria-label="Menu"
      >
        <MenuIcon className="h-5 w-5 group-data-[open]:hidden" />
        <CloseIcon className="hidden h-5 w-5 group-data-[open]:block" />
      </PopoverButton>
      <PopoverPanel
        focus
        transition
        className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-ground px-5 py-6 transition sm:px-8 duration-150 ease-out data-[closed]:-translate-y-2 data-[closed]:opacity-0"
      >
        <nav aria-label="Main">
          <ul className="divide-y divide-line">
            {navItems.map((item) => (
              <MobileNavItem key={item.href} {...item} />
            ))}
          </ul>
        </nav>
      </PopoverPanel>
    </Popover>
  )
}

function SearchButton({ onOpen }) {
  let [shortcut, setShortcut] = useState('')

  useEffect(() => {
    setShortcut(/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K')
  }, [])

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={loadPalette}
      onFocus={loadPalette}
      aria-label="Search"
      aria-keyshortcuts="Meta+K Control+K"
      className={clsx(
        iconButton,
        'w-10 gap-2 lg:w-auto lg:pl-3 lg:pr-2 lg:ring-1 lg:ring-inset lg:ring-line',
      )}
    >
      <SearchIcon className="h-[1.125rem] w-[1.125rem] lg:h-4 lg:w-4" />
      <span className="hidden text-sm lg:inline">Search</span>
      <kbd className="hidden min-w-[2.125rem] rounded bg-raised px-1.5 text-center font-sans text-xs text-faint lg:ml-4 lg:inline-block">
        {shortcut || '\u00a0'}
      </kbd>
    </button>
  )
}

function ThemeToggle() {
  let { nextTheme, toggleTheme } = useToggleTheme()
  let [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <button
      type="button"
      aria-label={mounted ? `Switch to ${nextTheme} theme` : 'Toggle theme'}
      onClick={toggleTheme}
      className={clsx(iconButton, 'w-10')}
    >
      <ThemeIcon className="h-[1.125rem] w-[1.125rem] transition-transform duration-500 dark:rotate-180" />
    </button>
  )
}

export function Header({ commands }) {
  let [paletteOpen, setPaletteOpen] = useState(false)
  // Kept mounted after first use so its closing transition can play.
  let [paletteUsed, setPaletteUsed] = useState(false)

  function openPalette() {
    setPaletteUsed(true)
    setPaletteOpen(true)
  }

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setPaletteUsed(true)
        setPaletteOpen((open) => !open)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ground/85 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center gap-2">
          <Link
            href="/"
            className="group -ml-1 mr-auto flex items-center gap-3 rounded-lg p-1"
          >
            <Image
              src={avatarImage}
              alt=""
              sizes="2.25rem"
              className="h-9 w-9 flex-none rounded-full bg-raised object-cover"
              priority
            />
            <span className="type-wide whitespace-nowrap text-sm font-semibold text-ink">
              Michael Mitrakos
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex">
              {navItems.map((item) => (
                <NavItem key={item.href} {...item} />
              ))}
            </ul>
          </nav>

          <div className="-mr-3 flex items-center gap-1 lg:ml-3">
            <SearchButton onOpen={openPalette} />
            <ThemeToggle />
            <MobileNavigation />
          </div>
        </div>
      </Container>

      {paletteUsed && (
        <CommandPalette
          commands={commands}
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
        />
      )}
    </header>
  )
}
