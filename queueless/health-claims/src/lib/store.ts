// Claims live in the browser so the demo works with no server, no account and
// no paid database. Three sample claims are seeded on first load so the
// tracking page and the insurer desk look real during a presentation.

import { eventFor, newClaimId, statusFlow, type Claim, type ClaimStatus } from './claims'

const KEY = 'mediclaim.claims.v1'

function isoDaysAgo(days: number, hour = 10): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 15, 0, 0)
  return date.toISOString()
}

function seed(): Claim[] {
  const rows: Array<{ ageDays: number; claim: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'history'>; upto: ClaimStatus }> = [
    {
      ageDays: 9,
      upto: 'settled',
      claim: {
        policyNo: 'HDFC/HP/7731902',
        insurerCode: 'HDFC',
        memberName: 'Rahul Verma',
        mobileLast4: '2211',
        hospitalId: 'HSP-107',
        admissionDate: isoDaysAgo(12).slice(0, 10),
        treatment: 'Cardiology',
        amount: 145000,
        documents: ['Hospital discharge summary', 'Itemised hospital bill', 'Investigation reports'],
        status: 'settled',
        pmjay: false,
        settlementRef: 'UTR-4471902281',
      },
    },
    {
      ageDays: 4,
      upto: 'insurer_review',
      claim: {
        policyNo: 'ICICI/G/9982314',
        insurerCode: 'ICICI',
        memberName: 'Meera Iyer',
        mobileLast4: '2233',
        hospitalId: 'HSP-103',
        admissionDate: isoDaysAgo(6).slice(0, 10),
        treatment: 'Neurology',
        amount: 86000,
        documents: ['Hospital discharge summary', 'Itemised hospital bill', 'Doctor prescription'],
        status: 'insurer_review',
        pmjay: false,
      },
    },
    {
      ageDays: 1,
      upto: 'verifying',
      claim: {
        policyNo: 'PMJAY/MH/0955127',
        insurerCode: 'PMJAY',
        memberName: 'Savitri Patil',
        mobileLast4: '4455',
        hospitalId: 'HSP-101',
        admissionDate: isoDaysAgo(2).slice(0, 10),
        treatment: 'Orthopaedics',
        packageCode: 'PKG-ORT-07',
        amount: 105000,
        documents: ['Hospital discharge summary', 'Government photo ID'],
        status: 'verifying',
        pmjay: true,
      },
    },
  ]

  const seeded: Claim[] = rows.map((row, index) => {
    const createdAt = isoDaysAgo(row.ageDays)
    const claim: Claim = {
      ...row.claim,
      id: `CLM-${new Date().getFullYear()}-${String(index + 1).padStart(4, '0')}`,
      createdAt,
      updatedAt: createdAt,
      history: [],
    }
    const lastIndex = statusFlow.indexOf(row.upto as (typeof statusFlow)[number])
    const history = statusFlow.slice(0, lastIndex + 1).map((status, step) => ({
      ...eventFor(claim, status, isoDaysAgo(row.ageDays - step, 10 + step)),
    }))
    claim.history = history
    claim.updatedAt = history[history.length - 1].at
    return claim
  })

  return seeded
}

export function loadClaims(): Claim[] {
  if (typeof localStorage === 'undefined') return seed()
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      const initial = seed()
      localStorage.setItem(KEY, JSON.stringify(initial))
      return initial
    }
    const parsed = JSON.parse(raw) as Claim[]
    return Array.isArray(parsed) ? parsed : seed()
  } catch {
    return seed()
  }
}

export function saveClaims(claims: Claim[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(claims))
  } catch {
    // Storage can be full or blocked; the session still works in memory.
  }
}

export function addClaim(input: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'history' | 'status'>): Claim {
  const claims = loadClaims()
  const now = new Date().toISOString()
  const claim: Claim = {
    ...input,
    id: newClaimId(claims),
    status: 'submitted',
    createdAt: now,
    updatedAt: now,
    history: [],
  }
  claim.history = [eventFor(claim, 'submitted', now)]
  saveClaims([claim, ...claims])
  return claim
}

export function updateClaim(id: string, status: ClaimStatus): Claim | null {
  const claims = loadClaims()
  const index = claims.findIndex((claim) => claim.id === id)
  if (index === -1) return null
  const claim = claims[index]
  const now = new Date().toISOString()
  const updated: Claim = {
    ...claim,
    status,
    updatedAt: now,
    settlementRef: status === 'settled' && !claim.settlementRef ? `UTR-${Math.floor(4000000000 + Math.random() * 999999999)}` : claim.settlementRef,
    history: [...claim.history, eventFor(claim, status, now)],
  }
  claims[index] = updated
  saveClaims(claims)
  return updated
}

export function findClaim(id: string, mobileLast4: string): Claim | undefined {
  const claim = loadClaims().find((row) => row.id.toLowerCase() === id.trim().toLowerCase())
  if (!claim) return undefined
  if (mobileLast4 && claim.mobileLast4 !== mobileLast4.replace(/\D/g, '').slice(-4)) return undefined
  return claim
}
