import { House, ShieldPlus, FolderHeart, ShieldCheck, Settings, ChevronLeft } from 'lucide-react'

const destinations = [
  { label: 'Home', hindi: 'होम', href: '/', icon: House },
  { label: 'Insurance', hindi: 'बीमा', href: '#/', icon: ShieldPlus },
  { label: 'Vault', hindi: 'वॉल्ट', href: '/#vault', icon: FolderHeart },
  { label: 'Schemes', hindi: 'योजनाएँ', href: '/#schemes', icon: ShieldCheck },
  { label: 'Settings', hindi: 'सेटिंग्स', href: '/#settings', icon: Settings },
]

export function Nav({ view }: { view: string }) {
  const hindi = document.documentElement.lang === 'hi'
  return (
    <>
      <header className="portal-header">
        <a href="/" className="portal-brand">
          <img src="/logo-mark.png?v=1" alt="" />
          Queueless
        </a>
        <a href={view === 'home' ? '/' : '#/'} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-dark">
          <ChevronLeft size={18} />
          {view === 'home' ? (hindi ? 'होम' : 'Home') : (hindi ? 'बीमा' : 'Insurance')}
        </a>
      </header>
      <nav className="bottom-nav" aria-label="Primary navigation">
        {destinations.map(({label, hindi: translated, href, icon: Icon}) => (
          <a key={href} className={href === '#/' ? 'nav-item active' : 'nav-item'} href={href}
             aria-current={href === '#/' ? 'page' : undefined}>
            <Icon aria-hidden="true" />
            <span>{hindi ? translated : label}</span>
          </a>
        ))}
      </nav>
    </>
  )
}
