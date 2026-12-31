import { useId } from 'react'

/** A titled block whose heading stays in view beside its content. */
export function Section({ title, children }) {
  let id = useId()

  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-10 gap-y-6 border-t border-line pt-8 lg:grid-cols-[16rem_1fr]"
    >
      <h2
        id={id}
        className="type-wide self-start text-xl font-semibold tracking-tight text-ink lg:sticky lg:top-24"
      >
        {title}
      </h2>
      <div>{children}</div>
    </section>
  )
}
