import clsx from 'clsx'

// Written out in full so Tailwind can see each class.
const swatches = {
  Product: 'bg-product',
  Content: 'bg-content',
  Agency: 'bg-agency',
  Community: 'bg-community',
}

export function CategorySwatch({ category, className }) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'inline-block h-2 w-2 flex-none rounded-full',
        swatches[category] ?? 'bg-faint',
        className,
      )}
    />
  )
}

/** The swatch always travels with its word, so colour is never the only cue. */
export function CategoryLabel({ category, className }) {
  return (
    <span
      className={clsx(
        'inline-flex flex-none items-center gap-1.5 text-xs text-faint',
        className,
      )}
    >
      <CategorySwatch category={category} />
      {category}
    </span>
  )
}
