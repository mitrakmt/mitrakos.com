import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { getCommands } from '@/lib/commands'

export async function Layout({ children }) {
  const commands = await getCommands()

  return (
    <div className="flex w-full min-w-0 flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-ground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <Header commands={commands} />
      <main id="main" className="flex-auto">
        {children}
      </main>
      <Footer />
    </div>
  )
}
