import clsx from 'clsx'

/** The opening of every inner page: one wide headline, one short paragraph. */
export function PageHeader({ title, children, className }) {
  return (
    <header className={clsx('pt-14 sm:pt-24', className)}>
      <h1 className="type-wide max-w-4xl text-balance text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
        {title}
      </h1>
      {children && (
        <div className="mt-6 max-w-2xl space-y-4 text-base text-muted sm:text-lg">
          {children}
        </div>
      )}
    </header>
  )
}
