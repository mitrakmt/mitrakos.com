import { Container } from '@/components/Container'
import { PageHeader } from '@/components/PageHeader'

export function SimpleLayout({ title, intro, children }) {
  return (
    <Container>
      <PageHeader title={title}>
        <p>{intro}</p>
      </PageHeader>
      {children && <div className="mt-14 sm:mt-20">{children}</div>}
    </Container>
  )
}
