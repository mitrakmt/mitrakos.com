'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'

import initjsArticles from '@/app/initjs/articles.json'
import { CategoryLabel } from '@/components/Category'
import { ExternalIcon, SearchIcon } from '@/components/Icons'
import { useToggleTheme } from '@/components/useToggleTheme'

const EMAIL = 'mike@higglo.io'
const MAX_RESULTS = 24

const initjsCommands = initjsArticles.map(({ title, url }) => ({
  group: 'initJS',
  label: title,
  href: url,
}))

/** Every word typed has to appear; matches at the start of the label lead. */
function search(commands, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    // The JavaScript archive is long, so it only turns up once searched for.
    return commands.filter(({ group }) => group !== 'initJS')
  }

  const scored = []
  for (const command of commands) {
    const label = command.label.toLowerCase()
    const haystack = `${label} ${command.group.toLowerCase()} ${command.href ?? ''}`
    if (!words.every((word) => haystack.includes(word))) continue
    const score = label.startsWith(words[0]) ? 0 : label.includes(words[0]) ? 1 : 2
    scored.push([score, command])
  }
  return scored
    .sort((a, b) => a[0] - b[0])
    .slice(0, MAX_RESULTS)
    .map(([, command]) => command)
}

function groupBy(commands) {
  const groups = new Map()
  for (const command of commands) {
    if (!groups.has(command.group)) groups.set(command.group, [])
    groups.get(command.group).push(command)
  }
  return [...groups]
}

export default function CommandPalette({ commands, open, onClose }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)
  const { nextTheme, toggleTheme } = useToggleTheme()

  const all = useMemo(
    () => [
      ...commands,
      { group: 'Actions', label: `Switch to ${nextTheme} theme`, action: 'theme' },
      { group: 'Actions', label: `Copy email address, ${EMAIL}`, action: 'email' },
      { group: 'Actions', label: 'Download CV', href: '/resume.pdf' },
      ...initjsCommands,
    ],
    [commands, nextTheme],
  )
  const groups = groupBy(search(all, query))

  // Start clean on opening, not on closing, so the list holds still as it fades.
  useEffect(() => {
    if (!open) return
    setQuery('')
    setCopied(false)
  }, [open])

  async function run(command) {
    if (!command) return

    if (command.action === 'email') {
      try {
        await navigator.clipboard.writeText(EMAIL)
        setCopied(true)
      } catch {
        // Clipboard access can be refused; the mail link is the next best thing.
        window.location.href = `mailto:${EMAIL}`
      }
      return
    }

    onClose()
    if (command.action === 'theme') {
      toggleTheme()
    } else if (command.href.startsWith('http') || command.href.endsWith('.pdf')) {
      window.open(command.href, '_blank', 'noopener,noreferrer')
    } else {
      router.push(command.href)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-ink/40 backdrop-blur-sm transition duration-150 ease-out data-[closed]:opacity-0 dark:bg-ground/80"
      />
      <div className="fixed inset-0 overflow-hidden p-4 sm:p-6 sm:pt-[14vh]">
        <DialogPanel
          transition
          className="mx-auto flex max-h-[min(34rem,100%)] max-w-xl flex-col overflow-hidden rounded-xl bg-surface shadow-2xl shadow-ink/25 ring-1 ring-line transition duration-150 ease-out data-[closed]:-translate-y-2 data-[closed]:opacity-0 dark:shadow-black/60"
        >
          <DialogTitle className="sr-only">Search the site</DialogTitle>
          <Combobox onChange={run}>
            <div className="flex items-center gap-3 border-b border-line px-4">
              <SearchIcon className="h-4 w-4 flex-none text-faint" />
              <ComboboxInput
                autoFocus
                aria-label="Search pages, projects and articles"
                placeholder="Search pages, projects and articles"
                autoComplete="off"
                onChange={(event) => setQuery(event.target.value)}
                // The combobox keeps the first Escape for itself, to close a
                // list that never closes here. One press should be enough.
                onKeyDown={(event) => {
                  if (event.key === 'Escape') onClose()
                }}
                className="h-14 w-full bg-transparent text-base text-ink outline-none placeholder:text-faint"
              />
              <button
                type="button"
                onClick={onClose}
                className="flex-none rounded-md px-1.5 py-0.5 text-xs text-faint ring-1 ring-line hover:text-ink"
              >
                Esc
              </button>
            </div>

            <ComboboxOptions static className="overflow-y-auto overscroll-contain p-2">
              {groups.map(([group, items]) => (
                <div key={group} role="group" aria-label={group}>
                  <p aria-hidden="true" className="px-3 pb-1 pt-3 text-xs text-faint">
                    {group}
                  </p>
                  {items.map((command) => (
                    <ComboboxOption
                      key={`${command.group}-${command.label}-${command.href ?? command.action}`}
                      value={command}
                      className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted data-[focus]:bg-raised data-[focus]:text-ink"
                    >
                      <span className="min-w-0 flex-auto truncate">
                        {command.action === 'email' && copied
                          ? 'Email address copied'
                          : command.label}
                      </span>
                      {command.category && (
                        <CategoryLabel category={command.category} />
                      )}
                      {command.href?.startsWith('http') && (
                        <ExternalIcon className="h-4 w-4 flex-none text-faint" />
                      )}
                    </ComboboxOption>
                  ))}
                </div>
              ))}
            </ComboboxOptions>

            {groups.length === 0 && (
              <p className="px-5 pb-8 pt-4 text-sm text-muted">
                Nothing matches “{query}”. Try a project name or a topic, like
                “hooks”.
              </p>
            )}
            <p role="status" className="sr-only">
              {copied ? 'Email address copied' : ''}
            </p>
          </Combobox>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
