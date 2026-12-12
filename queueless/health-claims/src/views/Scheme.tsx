import { ArrowRight, Check, MapPin, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Container, cx } from '../components/Layout'
import { Button, Card, Eyebrow, SectionTitle, inputClass } from '../components/ui'
import { formatMoney } from '../lib/claims'
import { hospitals, pmjay, pmjayPackages } from '../data/reference'

export function Scheme() {
  const [query, setQuery] = useState('')
  const [onlyPmjay, setOnlyPmjay] = useState(true)

  const list = useMemo(() => {
    const text = query.trim().toLowerCase()
    return hospitals
      .filter((hospital) => (onlyPmjay ? hospital.pmjay : true))
      .filter((hospital) =>
        text
          ? `${hospital.name} ${hospital.city} ${hospital.state} ${hospital.specialties.join(' ')}`.toLowerCase().includes(text)
          : true,
      )
  }, [query, onlyPmjay])

  return (
    <Container className="py-14">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <Eyebrow>Ayushman Bharat PM-JAY</Eyebrow>
          <h1 className="text-balance text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[46px]">
            Free hospital care for 12 crore families
          </h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-muted">
            {pmjay.fullName} pays for hospital treatment of poor and vulnerable families. An eligible family gets free
            treatment up to {formatMoney(pmjay.cover)} every year at a hospital on the scheme list. You pay no premium.
          </p>
          <p className="mt-3 text-[13px] text-faint">Run by the {pmjay.authority}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="#/apply">
              File a PM-JAY claim <ArrowRight />
            </Button>
            <Button href={`https://${pmjay.portal}`} target="_blank" rel="noreferrer" variant="secondary">
              Check your name
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {pmjay.facts.map((fact) => (
            <Card key={fact.label} className="p-4">
              <p className="text-[22px] font-semibold tracking-tight text-brand">{fact.value}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{fact.label}</p>
            </Card>
          ))}
        </div>
      </div>

      <section className="mt-16 grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-[18px] font-semibold tracking-tight">What the cover gives you</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {pmjay.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                {benefit}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="text-[18px] font-semibold tracking-tight">Who is eligible</h2>
          <ol className="mt-4 flex flex-col gap-4">
            {pmjay.eligibility.map((group, index) => (
              <li key={group.title} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-[12px] font-semibold text-brand">
                  {index + 1}
                </span>
                <div>
                  <p className="text-[13.5px] font-medium text-ink">{group.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{group.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="p-6">
          <h2 className="text-[18px] font-semibold tracking-tight">How to apply</h2>
          <ol className="mt-4 flex flex-col gap-3">
            {pmjay.steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-[13.5px] leading-relaxed text-muted">
                <span className="text-[12px] font-semibold text-brand">STEP {index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-control bg-surface-2 p-3 text-[12.5px] leading-relaxed text-muted">
            {pmjay.notes.map((note) => (
              <p key={note} className="mb-1.5 last:mb-0">
                {note}
              </p>
            ))}
            <p className="mt-1 font-medium text-ink">Helpline {pmjay.helpline}</p>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-[18px] font-semibold tracking-tight">Treatment packages</h2>
          <p className="mt-1 text-[13px] text-muted">Sample of the package list. Rates are indicative.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left">
              <thead>
                <tr className="border-b border-line text-[11.5px] uppercase tracking-[0.08em] text-faint">
                  <th className="py-2 font-medium">Package</th>
                  <th className="py-2 font-medium">Category</th>
                  <th className="py-2 text-right font-medium">Rate</th>
                </tr>
              </thead>
              <tbody>
                {pmjayPackages.map((item) => (
                  <tr key={item.code} className="border-b border-line last:border-0">
                    <td className="py-2.5 pr-3">
                      <p className="text-[13px] text-ink">{item.name}</p>
                      <p className="text-[11.5px] text-faint">{item.code}</p>
                    </td>
                    <td className="py-2.5 pr-3 text-[12.5px] text-muted">{item.category}</td>
                    <td className="py-2.5 text-right text-[13px] font-medium tabular-nums">{formatMoney(item.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <section className="mt-16">
        <SectionTitle
          align="left"
          eyebrow="Hospitals"
          title="Empanelled hospitals"
          description="Sample hospital list with cities and specialties. Replace it with the official state list before the presentation."
        />
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by hospital, city or specialty"
              aria-label="Search hospitals"
              className={cx(inputClass, 'pl-9')}
            />
          </div>
          <label className="flex h-11 items-center gap-2 rounded-control border border-line-strong bg-surface px-3.5 text-[13.5px] text-ink">
            <input
              type="checkbox"
              checked={onlyPmjay}
              onChange={(event) => setOnlyPmjay(event.target.checked)}
              className="size-4 accent-[#0d7a6f]"
            />
            PM-JAY empanelled only
          </label>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((hospital) => (
            <Card key={hospital.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[14px] font-semibold leading-snug tracking-tight">{hospital.name}</p>
                {hospital.pmjay ? (
                  <span className="shrink-0 rounded-full bg-good-soft px-2 py-0.5 text-[11px] font-medium text-good">PM-JAY</span>
                ) : (
                  <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-faint">Private</span>
                )}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-muted">
                <MapPin className="size-3.5" />
                {hospital.city}, {hospital.state}
              </p>
              <p className="mt-2 text-[12px] text-faint">
                {hospital.specialties.join(' · ')} · {hospital.beds} beds
              </p>
            </Card>
          ))}
          {list.length === 0 && (
            <p className="col-span-full rounded-card border border-line bg-surface p-8 text-center text-[13.5px] text-muted">
              No hospital matches that search.
            </p>
          )}
        </div>
      </section>
    </Container>
  )
}
