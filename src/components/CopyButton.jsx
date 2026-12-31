'use client'

import { useEffect, useState } from 'react'
import clsx from 'clsx'

import { CheckIcon, CopyIcon } from '@/components/Icons'

/** Copies text, or whatever `getText` returns when pressed, and says so. */
export function CopyButton({ text, getText, label = 'Copy', className }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text ?? getText())
      setCopied(true)
    } catch {
      // Clipboard access can be refused. The text is on the page to select.
    }
  }

  const Icon = copied ? CheckIcon : CopyIcon
  return (
    <button
      type="button"
      onClick={copy}
      className={clsx(
        'inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150',
        className,
      )}
    >
      <Icon className="h-4 w-4" />
      <span aria-live="polite">{copied ? 'Copied' : label}</span>
    </button>
  )
}
