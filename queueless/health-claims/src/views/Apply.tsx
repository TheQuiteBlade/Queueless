import { ArrowLeft, ArrowRight, ShieldCheck, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { Container, cx } from '../components/Layout'
import { Button, Card, Field, Notice, Row, inputClass } from '../components/ui'
import {
  insurers,
  ownerTypes,
  pmjayCode,
  policies,
  type Policy,
} from '../data/reference'
import {
  checkOtp,
  createOtp,
  formatDate,
  formatMoney,
  remainingCover,
  verifyIdentity,
  type Otp,
} from '../lib/claims'

const stepNames = ['Identity', 'One-time code', 'Policy match']
const sharedMockPolicyNumber = 'SH/2024/0088231'

function getMockPolicyNumber(slot: number | null, insurerCode: string) {
  return slot && insurers.some((insurer) => insurer.code === insurerCode) ? sharedMockPolicyNumber : null
}

type Draft = {
  insurerCode: string
  policyNo: string
  name: string
  dateOfBirth: string
  mobile: string
}

const emptyDraft: Draft = {
  insurerCode: '',
  policyNo: '',
  name: '',
  dateOfBirth: '',
  mobile: '',
}

const samples = [
  { label: 'Star Health policy', policy: policies[0] },
  { label: 'PM-JAY beneficiary', policy: policies[4] },
]

export function Apply() {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [matched, setMatched] = useState<{ policy: Policy; aadhaar: string } | null>(null)
  const [otp, setOtp] = useState<Otp | null>(null)
  const [otpInput, setOtpInput] = useState('')
  const [otpError, setOtpError] = useState('')
  const [otpNotice, setOtpNotice] = useState('')
  const [autofillNote, setAutofillNote] = useState('')
  const [mockPolicySlot, setMockPolicySlot] = useState<number | null>(null)
  const autofilledRef = useRef<Partial<Draft>>({})

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/auth/autofill', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((res) =>
        res.ok
          ? (res.json() as Promise<{
              authenticated?: boolean
              mockPolicySlot?: number | null
              autofill?: { name?: unknown; dateOfBirth?: unknown; mobile?: unknown } | null
            }>)
          : null,
      )
      .then((data) => {
        if (!data?.authenticated || !data.autofill) return
        const prefill: Partial<Draft> = {
          name: typeof data.autofill.name === 'string' ? data.autofill.name : '',
          dateOfBirth: typeof data.autofill.dateOfBirth === 'string' ? data.autofill.dateOfBirth : '',
          mobile: typeof data.autofill.mobile === 'string' ? data.autofill.mobile : '',
        }
        autofilledRef.current = prefill
        setMockPolicySlot(data.mockPolicySlot ?? null)
        setDraft((current) => ({
          ...current,
          policyNo: current.policyNo || getMockPolicyNumber(data.mockPolicySlot ?? null, current.insurerCode) || '',
          name: current.name || prefill.name || '',
          dateOfBirth: current.dateOfBirth || prefill.dateOfBirth || '',
          mobile: current.mobile || prefill.mobile || '',
        }))
        if (prefill.name || prefill.dateOfBirth || prefill.mobile) {
          setAutofillNote(
            prefill.dateOfBirth
              ? 'Name, date of birth, and mobile number prefilled from your active Queueless session.'
              : 'Name and mobile number prefilled from your active Queueless session. Enter your date of birth if not yet saved.',
          )
        }
      })
      .catch(() => {})

    return () => controller.abort()
  }, [])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const mockPolicyNumber = getMockPolicyNumber(mockPolicySlot, draft.insurerCode)

  function selectInsurer(insurerCode: string) {
    const policyNo = getMockPolicyNumber(mockPolicySlot, insurerCode)
    setDraft((current) => ({
      ...current,
      insurerCode,
      policyNo: policyNo ?? (mockPolicyNumber === current.policyNo ? '' : current.policyNo),
    }))
    setErrors((current) => ({ ...current, insurerCode: '', policyNo: '', identity: '' }))
  }

  function startVerification(event: FormEvent) {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!draft.insurerCode) next.insurerCode = 'Select your insurance company.'
    if (!draft.policyNo.trim()) next.policyNo = 'Enter the policy number.'
    if (!draft.name.trim()) next.name = 'Enter the holder name.'
    if (!draft.dateOfBirth) next.dateOfBirth = 'Enter the date of birth.'
    if (draft.mobile.replace(/\D/g, '').length !== 10) next.mobile = 'Enter the 10-digit mobile number on the policy.'
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }

    const profile = autofilledRef.current
    const mockPolicy: Policy | null = mockPolicyNumber && profile.name && profile.mobile
      ? {
          policyNo: mockPolicyNumber,
          insurerCode: draft.insurerCode,
          holderName: profile.name,
          dateOfBirth: profile.dateOfBirth || draft.dateOfBirth,
          mobile: profile.mobile,
          aadhaarLast4: '',
          plan: 'Queueless mock health policy',
          sumInsured: 500000,
          usedAmount: 0,
          validTo: '2026-12-31',
          members: 1,
          pmjay: false,
        }
      : null
    const result = verifyIdentity({
      insurerCode: draft.insurerCode,
      policyNo: draft.policyNo,
      name: draft.name,
      dateOfBirth: draft.dateOfBirth,
      mobile: draft.mobile,
    }, mockPolicy ? [...policies, mockPolicy] : policies)

    if (!result.ok) {
      setErrors({ identity: result.error })
      return
    }

    setMatched({ policy: result.policy, aadhaar: result.aadhaar })
    setOtp(createOtp())
    setOtpInput('')
    setOtpError('')
    setOtpNotice('')
    setStep(1)
  }

  function confirmOtp(event: FormEvent) {
    event.preventDefault()
    if (!otp) return
    const result = checkOtp(otp, otpInput)
    if (!result.ok) {
      setOtp({ ...otp, attempts: otp.attempts + 1 })
      setOtpError(result.error)
      return
    }
    setOtpError('')
    setStep(2)
  }

  function resendOtp() {
    setOtp(createOtp())
    setOtpInput('')
    setOtpError('')
    setOtpNotice('A new code was issued. The old code no longer works.')
  }

  return (
    <Container className="max-w-[900px] py-12">
      <h1 className="text-[30px] font-semibold tracking-[-0.025em] sm:text-[36px]">File a claim</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
        Three short steps. The claim only moves forward when your details match the insurer record and the code is
        correct.
      </p>

      <ol className="mt-8 flex flex-wrap gap-2">
        {stepNames.map((name, index) => (
          <li
            key={name}
            className={cx(
              'flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px]',
              index === step && 'border-brand bg-brand-soft font-medium text-brand',
              index < step && 'border-line bg-surface text-muted',
              index > step && 'border-line bg-transparent text-faint',
            )}
          >
            <span className="tabular-nums">{index < step ? '✓' : index + 1}</span>
            {name}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <Card className="p-6 sm:p-7">
          {step === 0 && (
            <form onSubmit={startVerification} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Insurance company" error={errors.insurerCode} className="sm:col-span-2">
                  <select
                    value={draft.insurerCode}
                    onChange={(event) => selectInsurer(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select your insurer</option>
                    <option value={pmjayCode}>Ayushman Bharat PM-JAY (government scheme)</option>
                    {ownerTypes.map((type) => (
                      <optgroup key={type} label={type}>
                        {insurers
                          .filter((insurer) => insurer.ownerType === type)
                          .map((insurer) => (
                            <option key={insurer.code} value={insurer.code}>
                              {insurer.name}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </Field>

                <Field label="Policy number" error={errors.policyNo} className="sm:col-span-2" hint="As printed on the policy schedule.">
                  <input
                    value={draft.policyNo}
                    onChange={(event) => set('policyNo', event.target.value)}
                    placeholder="SH/2024/0088231"
                    className={inputClass}
                    autoComplete="off"
                  />
                </Field>

                <Field label="Name of policy holder" error={errors.name}>
                  <input
                    value={draft.name}
                    onChange={(event) => set('name', event.target.value)}
                    placeholder="Ananya Sharma"
                    className={inputClass}
                    autoComplete="off"
                  />
                </Field>

                <Field label="Date of birth" error={errors.dateOfBirth}>
                  <input
                    type="date"
                    value={draft.dateOfBirth}
                    onChange={(event) => set('dateOfBirth', event.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Registered mobile number" error={errors.mobile} className="sm:col-span-2">
                  <input
                    value={draft.mobile}
                    onChange={(event) => set('mobile', event.target.value)}
                    placeholder="9820014477"
                    inputMode="numeric"
                    maxLength={10}
                    className={inputClass}
                    autoComplete="off"
                  />
                </Field>
              </div>

              {autofillNote && <Notice>{autofillNote}</Notice>}
              {errors.identity && <Notice tone="warn">{errors.identity}</Notice>}

              <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12.5px] text-faint">All four fields must match the insurer record.</p>
                <Button type="submit">
                  Verify and send code <ArrowRight />
                </Button>
              </div>
            </form>
          )}

          {step === 1 && matched && otp && (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-brand-soft text-brand">
                  <Smartphone className="size-5" />
                </span>
                <div>
                  <p className="text-[16px] font-semibold tracking-tight">Enter the six-digit code</p>
                  <p className="mt-0.5 text-[13.5px] text-muted">Sent to ••••••{matched.policy.mobile.slice(-4)}. The code expires in five minutes.</p>
                </div>
              </div>

              <div className="rounded-control border border-warn/25 bg-warn-soft p-3.5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-warn">Demo inbox — no SMS is sent</p>
                <p className="mt-1 flex items-baseline gap-3">
                  <span className="text-[24px] font-semibold tracking-[0.2em] text-ink">{otp.code}</span>
                  <span className="text-[12.5px] text-warn">Your code for this session</span>
                </p>
              </div>

              <form onSubmit={confirmOtp} className="flex flex-col gap-4">
                <Field label="One-time code" error={otpError}>
                  <input
                    value={otpInput}
                    onChange={(event) => {
                      setOtpInput(event.target.value)
                      setOtpError('')
                    }}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    className={cx(inputClass, 'text-[18px] tracking-[0.25em]')}
                    autoFocus
                  />
                </Field>
                {otpNotice && <Notice>{otpNotice}</Notice>}
                <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <Button variant="ghost" onClick={resendOtp}>
                    Send a new code
                  </Button>
                  <Button type="submit" disabled={otpInput.replace(/\D/g, '').length !== 6}>
                    Confirm code <ArrowRight />
                  </Button>
                </div>
              </form>
            </div>
          )}

          {step === 2 && matched && (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-good-soft text-good">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="text-[16px] font-semibold tracking-tight">Identity and policy matched</p>
                  <p className="mt-0.5 text-[13.5px] text-muted">The policy, the holder and the mobile number agree with the insurer record.</p>
                </div>
              </div>

              <div className="rounded-card border border-line bg-surface-2 p-5">
                <p className="text-[12px] uppercase tracking-[0.1em] text-faint">Member record</p>
                <div className="mt-2 divide-y divide-line">
                  <Row label="Holder" value={matched.policy.holderName} />
                  <Row label="Policy number" value={matched.policy.policyNo} />
                  <Row label="Plan" value={matched.policy.plan} />
                  <Row label="Aadhaar on record" value={matched.aadhaar} />
                  <Row label="Sum insured" value={formatMoney(matched.policy.sumInsured)} />
                  <Row label="Used so far" value={formatMoney(matched.policy.usedAmount)} />
                  <Row label="Cover left" value={<span className="text-good">{formatMoney(remainingCover(matched.policy))}</span>} />
                  <Row label="Valid to" value={formatDate(matched.policy.validTo)} />
                  <Row label="Members covered" value={String(matched.policy.members)} />
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                <Button variant="ghost" onClick={() => setStep(0)}>
                  <ArrowLeft /> Use other details
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDraft({ ...emptyDraft, ...autofilledRef.current })
                    setMatched(null)
                    setOtp(null)
                    setErrors({})
                    setStep(0)
                  }}
                >
                  Check another policy
                </Button>
              </div>
            </div>
          )}
        </Card>

        <aside className="flex flex-col gap-4">
          <Card className="p-5">
            <p className="text-[13px] font-semibold">Sample records</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
              Fill the identity form with one of these records to run the flow.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {samples.map((sample) => (
                <button
                  key={sample.policy.policyNo}
                  type="button"
                  onClick={() => {
                    setDraft({
                      ...emptyDraft,
                      insurerCode: sample.policy.insurerCode,
                      policyNo: sample.policy.policyNo,
                      name: sample.policy.holderName,
                      dateOfBirth: sample.policy.dateOfBirth,
                      mobile: sample.policy.mobile,
                    })
                    setErrors({})
                    setStep(0)
                  }}
                  className="rounded-control border border-line px-3 py-2 text-left text-[12.5px] transition-colors hover:border-brand/40 hover:bg-brand-soft/50"
                >
                  <span className="block font-medium text-ink">{sample.label}</span>
                  <span className="block text-muted">{sample.policy.policyNo}</span>
                  <span className="block text-faint">
                    {sample.policy.holderName} · {sample.policy.mobile.slice(-4)} · DOB {formatDate(sample.policy.dateOfBirth)}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[13px] font-semibold">What happens next</p>
            <ul className="mt-2 flex flex-col gap-2 text-[12.5px] leading-relaxed text-muted">
              <li>1. Documents are checked at the desk.</li>
              <li>2. The insurer reviews the bill and the treatment.</li>
              <li>3. Approval or rejection is recorded with a reason.</li>
              <li>4. Payment goes to the hospital account.</li>
            </ul>
          </Card>
        </aside>
      </div>
    </Container>
  )
}
