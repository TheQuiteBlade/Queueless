import { ArrowRight, Building2, ShieldCheck, ClipboardList } from 'lucide-react'
import { Container } from '../components/Layout'
import { insurers } from '../data/reference'

export function Home() {
  const hi = document.documentElement.lang === 'hi'
  const services = [
    { href: '#/insurers', icon: Building2, title: hi ? 'बीमा कंपनियाँ' : 'Find an insurer',
      text: hi ? 'बीमा कंपनियों की सूची देखें' : 'Browse ' + insurers.length + ' insurance companies' },
    { href: '#/scheme', icon: ShieldCheck, title: hi ? 'आयुष्मान भारत PM-JAY' : 'Ayushman Bharat PM-JAY',
      text: hi ? 'योजना और अस्पताल देखें' : 'Explore benefits and hospitals' },
    { href: '#/desk', icon: ClipboardList, title: hi ? 'बीमाकर्ता डेस्क' : 'Insurer desk',
      text: hi ? 'नमूना दावे देखें' : 'Review sample claims' },
  ]
  return (
    <Container className="insurance-home">
      <h1>{hi ? 'स्वास्थ्य बीमा' : 'Health insurance'}</h1>
      <p className="mt-1 text-muted">{hi ? 'पॉलिसी और दावे' : 'Policies and claims'}</p>
      <section className="visit-panel my-6">
        <h2>{hi ? 'अपनी पॉलिसी जाँचें' : 'Check your policy'}</h2>
        <p>{hi ? 'बीमा कंपनी चुनें और अपना कवर देखें।' : 'Choose your insurer and verify your details to see your available cover.'}</p>
        <div className="visit-actions">
          <a className="inline-flex items-center justify-center gap-2 bg-white px-5 text-brand-dark" href="#/apply">
            {hi ? 'दावा शुरू करें' : 'Start a claim'} <ArrowRight size={18} />
          </a>
          <a className="inline-flex items-center justify-center border border-white/60 px-5 text-white" href="#/track">
            {hi ? 'दावे की स्थिति' : 'Track a claim'}
          </a>
        </div>
      </section>
      <h2 className="text-xl font-bold tracking-tight">{hi ? 'बीमा सेवाएँ' : 'Insurance services'}</h2>
      <div className="service-list">
        {services.map(({ href, icon: Icon, title, text }) => (
          <a key={href} href={href} className="service-link">
            <span className="service-icon"><Icon size={22} aria-hidden="true" /></span>
            <span><strong>{title}</strong><small>{text}</small></span>
            <span className="arrow" aria-hidden="true">›</span>
          </a>
        ))}
      </div>
    </Container>
  )
}
