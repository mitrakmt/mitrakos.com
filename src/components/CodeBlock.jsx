'use client'

import { useRef } from 'react'

import { CopyButton } from '@/components/CopyButton'

const languageNames = {
  bash: 'Terminal',
  sh: 'Terminal',
  js: 'JavaScript',
  javascript: 'JavaScript',
  jsx: 'JSX',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
}

/** A fenced code block from an article, with its language and a copy button. */
export function CodeBlock({ className, children, ...props }) {
  const ref = useRef(null)
  const language = /language-(\w+)/.exec(className ?? '')?.[1]

  return (
    <div className="not-prose my-8 overflow-hidden rounded-xl bg-[#0b1626] ring-1 ring-line dark:bg-surface">
      <div className="flex h-11 items-center justify-between border-b border-white/10 pl-5 pr-2 text-xs text-[#8ba0ba]">
        <span>{languageNames[language] ?? language ?? 'Code'}</span>
        <CopyButton
          getText={() => ref.current.textContent.trimEnd()}
          className="hover:bg-white/10 hover:text-white"
        />
      </div>
      <pre
        ref={ref}
        className={`${className ?? ''} overflow-x-auto p-5 font-mono text-[0.875rem] leading-6 text-[#dce7f3]`}
        {...props}
      >
        {children}
      </pre>
    </div>
  )
}
