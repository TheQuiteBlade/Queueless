import { useState } from 'react'

import { Container, cx } from '../components/Layout'
import { Button, Card, Notice, StatusBadge } from '../components/ui'
import { findHospital, findInsurer } from '../data/reference'
import { formatDate, formatDateTime, formatMoney, nextStatus, statusLabel, type Claim, type ClaimStatus } from '../lib/claims'
import { loadClaims, updateClaim } from '../lib/store'

const filters: Array<ClaimStatus | 'all'> = ['all', 'submitted', 'verifying', 'insurer_review', 'approved', 'settled', 'rejected']

export function Desk() {
  const [claims, setClaims] = useState<Claim[]>(() => loadClaims())
  const [filter, setFilter] = useState<ClaimStatus | 'all'>('all')

  const visible = filter === 'all' ? claims : claims.filter((claim) => claim.status === filter)
  const open = claims.filter((claim) => claim.status !== 'settled' && claim.status !== 'rejected').length
  const total = claims.reduce((sum, claim) => sum + claim.amount, 0)

  function advance(claim: Claim) {
    const target = nextStatus(claim.status)
    if (!target) return
    const updated = updateClaim(claim.id, target)
    if (updated) setClaims(loadClaims())
  }

  function reject(claim: Claim) {
    const updated = updateClaim(claim.id, 'rejected')
    if (updated) setClaims(loadClaims())
  }

  return (
    <Container className="py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.025em] sm:text-[36px]">Insurer desk</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
            Every claim in this browser, with its documents and history. Move a claim forward one stage at a time.
          </p>
        </div>
        <Button href="#/apply" variant="secondary" size="sm">
          New test claim
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Claims', value: String(claims.length) },
          { label: 'Still open', value: String(open) },
          { label: 'Amount claimed', value: formatMoney(total) },
          { label: 'Decision target', value: '24 h' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-[12px] text-muted">{stat.label}</p>
            <p className="mt-1 text-[22px] font-semibold tracking-tight">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={cx(
              'rounded-full border px-3 py-1.5 text-[12.5px] transition-colors',
              filter === value ? 'border-brand bg-brand-soft font-medium text-brand' : 'border-line text-muted hover:text-ink',
            )}
          >
            {value === 'all' ? 'All claims' : statusLabel[value]}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {visible.map((claim) => {
          const target = nextStatus(claim.status)
          return (
            <Card key={claim.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold tracking-tight">{claim.id}</p>
                    <StatusBadge status={claim.status} label={statusLabel[claim.status]} />
                    {claim.pmjay && (
                      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">PM-JAY</span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-muted">
                    {claim.memberName} · {claim.policyNo} · {findInsurer(claim.insurerCode)?.name ?? 'Ayushman Bharat PM-JAY'}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-faint">
                    {findHospital(claim.hospitalId)?.name ?? '—'} · admission {formatDate(claim.admissionDate)} ·{' '}
                    {claim.treatment} · {claim.documents.length} documents
                  </p>
                  <p className="mt-1 text-[12px] text-faint">Last update {formatDateTime(claim.updatedAt)}</p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <p className="text-[18px] font-semibold tracking-tight">{formatMoney(claim.amount)}</p>
                  <div className="flex flex-wrap gap-2">
                    {target && (
                      <Button size="sm" onClick={() => advance(claim)}>
                        Move to {statusLabel[target]}
                      </Button>
                    )}
                    {claim.status !== 'settled' && claim.status !== 'rejected' && (
                      <Button size="sm" variant="danger" onClick={() => reject(claim)}>
                        Reject
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" href={`#/track/${claim.id}`}>
                      Open
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-control bg-surface-2 px-3.5 py-2.5">
                <p className="text-[12px] text-muted">{claim.history[claim.history.length - 1]?.note}</p>
              </div>
            </Card>
          )
        })}

        {visible.length === 0 && (
          <Card className="p-10 text-center text-[13.5px] text-muted">No claim has this status.</Card>
        )}
      </div>

      <div className="mt-6">
        <Notice>
          Status changes here are local to this browser and stand in for the insurer back office. A live build would
          call each insurer's claim API and keep the file in a database.
        </Notice>
      </div>
    </Container>
  )
}
