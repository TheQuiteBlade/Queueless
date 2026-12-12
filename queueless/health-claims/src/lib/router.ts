// Tiny hash router: #/apply, #/track/CLM-2026-0004 and so on. A hash route
// needs no server rewrite, so the static build works anywhere.

export type Route = { view: string; param?: string }

export function parseRoute(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '')
  if (!clean) return { view: 'home' }
  const [view, param] = clean.split('/')
  return { view: view || 'home', param: param || undefined }
}

export function navigate(path: string): void {
  window.location.hash = path.startsWith('#') ? path : `#/${path.replace(/^\//, '')}`
}
