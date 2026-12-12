import type { ComponentType } from 'react'

import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { parseRoute } from './lib/router'
import { useRoute } from './lib/useRoute'
import { Apply } from './views/Apply'
import { Desk } from './views/Desk'
import { Home } from './views/Home'
import { Insurers } from './views/Insurers'
import { Scheme } from './views/Scheme'
import { Track } from './views/Track'

const views: Record<string, ComponentType<{ param?: string }>> = {
  home: Home,
  apply: Apply,
  track: Track,
  scheme: Scheme,
  insurers: Insurers,
  desk: Desk,
}

export function App() {
  const route = parseRoute(useRoute())
  const View = views[route.view] ?? Home

  return (
    <div className="flex min-h-dvh flex-col">
      <Nav view={route.view} />
      <main className="flex-1">
        <View param={route.param} />
      </main>
      <Footer />
    </div>
  )
}
