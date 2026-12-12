import { Container } from './Layout'

export function Footer() {
  return (
    <footer className="mt-8 border-t border-line bg-surface">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-muted">
        <p className="max-w-lg">MediClaim demo. Claims use sample policies and stay in this browser.</p>
        <a className="py-3 font-semibold text-brand-dark" href="tel:14555">PM-JAY helpline: 14555</a>
      </Container>
    </footer>
  )
}
