import clsx from 'clsx'

export function Prose({ className, ...props }) {
  return (
    <div className={clsx(className, 'prose [&>:first-child]:mt-0')} {...props} />
  )
}
