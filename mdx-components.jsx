import Image from 'next/image'

import { CodeBlock } from '@/components/CodeBlock'
import { slugify } from '@/lib/slugify'

/** Section headings carry an id, so the contents list and links can reach them. */
function heading(Tag) {
  return function Heading({ children, ...props }) {
    return (
      <Tag id={slugify(children)} {...props}>
        {children}
      </Tag>
    )
  }
}

export function useMDXComponents(components) {
  return {
    ...components,
    h2: heading('h2'),
    h3: heading('h3'),
    pre: CodeBlock,
    Image: (props) => <Image {...props} />,
  }
}
