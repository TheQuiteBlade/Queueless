import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Container, cx } from '../components/Layout'
import { Card, inputClass, SectionTitle } from '../components/ui'
import { insurers, marketTotal, ownerShort, ownerTypes, type OwnerType } from '../data/reference'

type Sort = 'premium' | 'claims' | 'icr'

const crore = (lakh: number) => (lakh / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })

export function Insurers() {
  const [query, setQuery] = useState('')
  const [owner, setOwner] = useState<OwnerType | 'All'>('All')
  const [sort, setSort] = useState<Sort>('premium')

  const rows = useMemo(() => {
    const text = query.trim().toLowerCase()
    return insurers
      .filter((insurer) => (owner === 'All' ? true : insurer.ownerType === owner))
      .filter((insurer) => (text ? insurer.name.toLowerCase().includes(text) : true))
      .slice()
      .sort((a, b) => (sort === 'icr' ? b.icr - a.icr : sort === 'claims' ? b.claimsLakh - a.claimsLakh : b.premiumLakh - a.premiumLakh))
  }, [query, owner, sort])

  return (
    <Container className="py-14">
      <SectionTitle
        align="left"
        eyebrow="Insurer directory"
        title="Health insurance in India, FY 2024-25"
        description="Net earned health premium, claims incurred and the incurred claims ratio for each listed insurer. Figures from the IRDAI Handbook 2024-25, Table 62. Amounts are shown in ₹ crore."
      />

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search an insurer"
            aria-label="Search an insurer"
            className={cx(inputClass, 'pl-9')}
          />
        </div>
        <select
          value={owner}
          onChange={(event) => setOwner(event.target.value as OwnerType | 'All')}
          aria-label="Owner type"
          className={cx(inputClass, 'sm:w-[190px]')}
        >
          <option value="All">All owner types</option>
          {ownerTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as Sort)}
          aria-label="Sort by"
          className={cx(inputClass, 'sm:w-[190px]')}
        >
          <option value="premium">Sort: premium</option>
          <option value="claims">Sort: claims</option>
          <option value="icr">Sort: claim ratio</option>
        </select>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-[12px] uppercase tracking-[0.08em] text-faint">
                <th className="px-5 py-3 font-medium">Insurer</th>
                <th className="px-3 py-3 font-medium">Owner</th>
                <th className="px-3 py-3 text-right font-medium">Premium ₹ cr</th>
                <th className="px-3 py-3 text-right font-medium">Claims ₹ cr</th>
                <th className="px-3 py-3 text-right font-medium">Claim ratio</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((insurer) => (
                <tr key={insurer.code} className="border-b border-line last:border-0 hover:bg-surface-2">
                  <td className="px-5 py-3">
                    <p className="text-[13.5px] font-medium text-ink">{insurer.name}</p>
                    <p className="text-[12px] text-faint">{insurer.code}</p>
                  </td>
                  <td className="px-3 py-3 text-[12.5px] text-muted">{ownerShort[insurer.ownerType]}</td>
                  <td className="px-3 py-3 text-right text-[13px] tabular-nums">{crore(insurer.premiumLakh)}</td>
                  <td className="px-3 py-3 text-right text-[13px] tabular-nums">{crore(insurer.claimsLakh)}</td>
                  <td
                    className={cx(
                      'px-3 py-3 text-right text-[13px] font-medium tabular-nums',
                      insurer.icr >= 100 ? 'text-bad' : insurer.icr >= 90 ? 'text-warn' : 'text-good',
                    )}
                  >
                    {insurer.icr}%
                  </td>
                  <td className="px-5 py-3">
                    <div className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-line">
                      <div
                        className={cx('h-full rounded-full', insurer.icr >= 100 ? 'bg-bad' : insurer.icr >= 90 ? 'bg-warn' : 'bg-good')}
                        style={{ width: `${Math.min(insurer.icr, 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[13.5px] text-muted">
                    No insurer matches that search.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-line-strong bg-surface-2 text-[13px]">
                <td className="px-5 py-3 font-medium">Total, all listed insurers</td>
                <td className="px-3 py-3 text-[12px] text-faint">{insurers.length} insurers</td>
                <td className="px-3 py-3 text-right font-medium tabular-nums">{crore(marketTotal.premiumLakh)}</td>
                <td className="px-3 py-3 text-right font-medium tabular-nums">{crore(marketTotal.claimsLakh)}</td>
                <td className="px-3 py-3 text-right font-medium tabular-nums">{marketTotal.icr}%</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { title: 'What the ratio means', body: 'Claims paid divided by premium earned. A ratio above 100% means the insurer paid out more than it earned in that year.' },
          { title: 'Amounts', body: 'Figures are net earned premium and claims incurred, in ₹ crore. The workbook stores them in ₹ lakh; this page divides by 100.' },
          { title: 'Source', body: 'IRDAI Handbook on Indian Insurance Statistics, Table 62, health insurance, FY 2024-25. Downloaded 11 December 2026.' },
        ].map((item) => (
          <Card key={item.title} className="p-5">
            <p className="text-[13.5px] font-semibold">{item.title}</p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{item.body}</p>
          </Card>
        ))}
      </div>
    </Container>
  )
}
