import { forwardRef } from 'react'
import clsx from 'clsx'

/** The one page width. Everything on the site lines up on these two edges. */
export const Container = forwardRef(function Container(
  { className, children, ...props },
  ref,
) {
  return (
    <div ref={ref} className={clsx('px-5 sm:px-8', className)} {...props}>
      <div className="mx-auto w-full max-w-page">{children}</div>
    </div>
  )
})
