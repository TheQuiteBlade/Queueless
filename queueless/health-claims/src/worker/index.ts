import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

// The Worker in front of the static site. It acknowledges a claim dispatch so
// the browser flow makes a real network call. Nothing is stored and no insurer
// is contacted; the claim itself is kept in the browser.
type Env = {
  ASSETS: Fetcher
}

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/claims', async (c) => {
  const body = await c.req.json<{ insurerCode?: unknown; policyNo?: unknown; amount?: unknown }>().catch(() => null)
  const insurerCode = typeof body?.insurerCode === 'string' ? body.insurerCode.trim() : ''
  const policyNo = typeof body?.policyNo === 'string' ? body.policyNo.trim() : ''
  const amount = typeof body?.amount === 'number' ? body.amount : Number(body?.amount)

  if (!insurerCode || !policyNo) {
    return c.json({ error: 'An insurer and a policy number are required.' }, 400)
  }
  if (!Number.isFinite(amount) || amount <= 0 || amount > 50_000_000) {
    return c.json({ error: 'The claimed amount is not valid.' }, 400)
  }

  const reference = `DSP-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`
  return c.json(
    {
      ok: true,
      demo: true,
      reference,
      dispatchedAt: new Date().toISOString(),
      slaHours: 24,
      message: 'Demo dispatch receipt. No insurer received this claim.',
    },
    202,
  )
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
