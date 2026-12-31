import Link from 'next/link'
import clsx from 'clsx'

/** A text entry whose whole area is the link, when its title has one. */
export function Card({ as, className, children }) {
  let Component = as ?? 'div'

  return (
    <Component
      className={clsx(className, 'group relative flex flex-col items-start')}
    >
      {children}
    </Component>
  )
}

Card.Title = function CardTitle({ as, href, children }) {
  let Component = as ?? 'h2'

  return (
    <Component className="text-lg font-semibold text-ink">
      {href ? (
        <Link
          href={href}
          className="transition-colors duration-150 after:absolute after:-inset-x-4 after:-inset-y-3 after:rounded-xl group-hover:text-signal"
        >
          {children}
        </Link>
      ) : (
        children
      )}
    </Component>
  )
}

Card.Description = function CardDescription({ children }) {
  return <p className="mt-2 max-w-2xl text-sm text-muted">{children}</p>
}

Card.Eyebrow = function CardEyebrow({ as, className, children, ...props }) {
  let Component = as ?? 'p'

  return (
    <Component
      className={clsx(className, 'order-first mb-1 text-sm text-faint')}
      {...props}
    >
      {children}
    </Component>
  )
}
