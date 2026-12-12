import { ArrowRight, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import { Container } from '../components/Layout'
import { Stepper } from '../components/Stepper'
import { Button, Card, Field, Notice, Row, StatusBadge, inputClass } from '../components/ui'
import { findHospital, findInsurer } from '../data/reference'
import { formatDate, formatDateTime, formatMoney, statusLabel } from '../lib/claims'
import { findClaim, loadClaims } from '../lib/store'
import type { Claim } from '../lib/claims'

export function Track({ param }: { param?: string }) {
  const [claimId, setClaimId] = useState(param ?? '')
  const [last4, setLast4] = useState('')
  const [claim, setClaim] = useState<Claim | null>(null)
  const [error, setError] = useState('')
  const [samples, setSamples] = useState<Claim[]>([])

  useEffect(() => {
    setClaimId(param ?? '')
    setError('')
    setSamples(loadClaims().slice(0, 3))
    // A claim link from the app opens the status straight away. A typed number
    // still needs the mobile digits.
    setClaim(param ? findClaim(param, '') ?? null : null)
  }, [param])

  function search(event: FormEvent) {
    event.preventDefault()
    if (!claimId.trim()) {
      setError('Enter the claim number.')
      return
    }
    const found = findClaim(claimId, last4)
    if (!found) {
      setClaim(null)
      setError('No claim matches that number and mobile ending. Check both, or use a sample claim below.')
      return
    }
    setError('')
    setClaim(found)
  }

  return (
    <Container className="max-w-[900px] py-12">
      <h1 className="text-[30px] font-semibold tracking-[-0.025em] sm:text-[36px]">Track a claim</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        Enter the claim number and the last four digits of the registered mobile number.
      </p>

      <Card className="mt-6 p-5 sm:p-6">
        <form onSubmit={search} className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
          <Field label="Claim number">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input
                value={claimId}
                onChange={(event) => setClaimId(event.target.value)}
                placeholder="CLM-2026-0004"
                className={`${inputClass} pl-9`}
                autoComplete="off"
              />
            </div>
          </Field>
          <Field label="Mobile, last 4 digits">
            <input
              value={last4}
              onChange={(event) => setLast4(event.target.value)}
              placeholder="4477"
              inputMode="numeric"
              maxLength={4}
              className={inputClass}
              autoComplete="off"
            />
          </Field>
          <Button type="submit" className="h-11">
            Show status
          </Button>
        </form>
        {error && (
          <div className="mt-3">
            <Notice tone="warn">{error}</Notice>
          </div>
        )}
        {samples.length > 0 && !claim && (
          <div className="mt-4 border-t border-line pt-3">
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-faint">Sample claims</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {samples.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setClaimId(item.id)
                    setLast4(item.mobileLast4)
                    setClaim(findClaim(item.id, item.mobileLast4) ?? null)
                    setError('')
                  }}
                  className="rounded-full border border-line px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-brand/40 hover:text-ink"
                >
                  {item.id} · {item.mobileLast4}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {claim && (
        <div className="mt-6 flex flex-col gap-4">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[12px] uppercase tracking-[0.1em] text-faint">Claim number</p>
                <p className="mt-1 text-[24px] font-semibold tracking-tight">{claim.id}</p>
                <p className="mt-1 text-[13px] text-muted">
                  {claim.memberName} · {findInsurer(claim.insurerCode)?.name ?? 'Ayushman Bharat PM-JAY'}
                </p>
              </div>
              <div className="text-right">
                <StatusBadge status={claim.status} label={statusLabel[claim.status]} />
                <p className="mt-2 text-[22px] font-semibold tracking-tight">{formatMoney(claim.amount)}</p>
                <p className="text-[12px] text-faint">updated {formatDateTime(claim.updatedAt)}</p>
              </div>
            </div>

            <div className="mt-7">
              <Stepper status={claim.status} />
            </div>

            <div className="mt-6 rounded-card bg-surface-2 p-4">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-faint">Now</p>
              <p className="mt-1 text-[14px] leading-relaxed text-ink">{claim.history[claim.history.length - 1]?.note}</p>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <p className="text-[13px] font-semibold">Claim details</p>
              <div className="mt-2 divide-y divide-line">
                <Row label="Policy" value={claim.policyNo} />
                <Row label="Hospital" value={findHospital(claim.hospitalId)?.name ?? '—'} />
                <Row label="City" value={findHospital(claim.hospitalId)?.city ?? '—'} />
                <Row label="Admission" value={formatDate(claim.admissionDate)} />
                <Row label="Treatment" value={claim.treatment} />
                {claim.packageCode && <Row label="PM-JAY package" value={claim.packageCode} />}
                <Row label="Scheme" value={claim.pmjay ? 'Ayushman Bharat PM-JAY' : 'Private insurance'} />
                <Row label="Documents" value={String(claim.documents.length)} />
              </div>
            </Card>

            <Card className="p-5">
              <p className="text-[13px] font-semibold">History</p>
              <ol className="mt-3 flex flex-col gap-3">
                {claim.history
                  .slice()
                  .reverse()
                  .map((event) => (
                    <li key={`${event.status}-${event.at}`} className="flex gap-3">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
                      <div>
                        <p className="text-[13px] font-medium text-ink">
                          {statusLabel[event.status]}
                          <span className="ml-2 text-[12px] font-normal text-faint">{formatDateTime(event.at)}</span>
                        </p>
                        <p className="text-[12.5px] leading-relaxed text-muted">{event.note}</p>
                      </div>
                    </li>
                  ))}
              </ol>
              <Button href="#/apply" variant="secondary" size="sm" className="mt-4">
                File another claim <ArrowRight />
              </Button>
            </Card>
          </div>
        </div>
      )}
    </Container>
  )
}
