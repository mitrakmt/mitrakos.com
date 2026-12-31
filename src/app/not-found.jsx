import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { DotText } from '@/components/dots/DotText'

export default function NotFound() {
  return (
    <Container className="pt-14 sm:pt-20">
      <DotText text="404" className="h-44 max-w-3xl sm:h-80" />
      <h1 className="type-wide mt-10 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
        Sorry, we couldn’t find the page you’re looking for. It may have moved,
        or the address may have a typo.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button href="/">Go back home</Button>
        <Button href="/projects" variant="secondary">
          See the projects
        </Button>
      </div>
    </Container>
  )
}
