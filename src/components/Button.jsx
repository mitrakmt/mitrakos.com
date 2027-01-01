import Link from 'next/link'
import clsx from 'clsx'

const variantStyles = {
  primary:
    'bg-ink text-ground hover:bg-signal active:bg-signal/85',
  secondary:
    'text-ink ring-1 ring-inset ring-line hover:bg-raised/60 hover:ring-faint/60 active:bg-raised',
}

export function Button({ variant = 'primary', className, ...props }) {
  className = clsx(
    'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors duration-150',
    variantStyles[variant],
    className,
  )

  if (props.target === '_blank' && !props.rel) {
    props.rel = 'noopener noreferrer'
  }

  if (typeof props.href === 'undefined') {
    return <button className={className} {...props} />
  }

  // A file, not a page: <Link> would download it in advance as if it were one.
  if (/\.\w+$/.test(props.href)) {
    return <a className={className} {...props} />
  }

  return <Link className={className} {...props} />
}
