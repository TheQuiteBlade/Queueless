// Claim rules: identity matching, one-time codes and the status timeline.
// Everything runs in the browser against the sample data in src/data.

import { findHospital, findInsurer, policies, type Policy } from '../data/reference'

export const statusFlow = ['submitted', 'verifying', 'insurer_review', 'approved', 'settled'] as const

export type ClaimStatus = (typeof statusFlow)[number] | 'rejected'

export const statusLabel: Record<ClaimStatus, string> = {
  submitted: 'Submitted',
  verifying: 'Verifying documents',
  insurer_review: 'Insurer review',
  approved: 'Approved',
  settled: 'Settled',
  rejected: 'Rejected',
}

export type ClaimEvent = { status: ClaimStatus; at: string; note: string }

export type Claim = {
  id: string
  policyNo: string
  insurerCode: string
  memberName: string
  mobileLast4: string
  hospitalId: string
  admissionDate: string
  treatment: string
  packageCode?: string
  amount: number
  documents: string[]
  status: ClaimStatus
  pmjay: boolean
  createdAt: string
  updatedAt: string
  history: ClaimEvent[]
  settlementRef?: string
}

export function maskMobile(mobile: string): string {
  return mobile.length >= 4 ? `••••••${mobile.slice(-4)}` : '••••'
}

export function maskAadhaar(last4: string): string {
  return `XXXX XXXX ${last4}`
}

export function normaliseName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function formatMoney(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`
}

export function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export type IdentityInput = {
  insurerCode: string
  policyNo: string
  name: string
  dateOfBirth: string
  mobile: string
}

export type IdentityResult =
  | { ok: true; policy: Policy; aadhaar: string }
  | { ok: false; error: string }

// Checks the policy against the insurer's member record: policy number, the
// registered holder name, the date of birth and the last four digits of the
// registered mobile number.
export function verifyIdentity(input: IdentityInput, availablePolicies: readonly Policy[] = policies): IdentityResult {
  if (!input.insurerCode) return { ok: false, error: 'Select your insurance company.' }

  const matchingPolicies = availablePolicies.filter(
    (row) =>
      row.insurerCode === input.insurerCode &&
      row.policyNo.toLowerCase() === input.policyNo.trim().toLowerCase(),
  )
  const holderName = normaliseName(input.name)
  const policy = matchingPolicies.find((row) => normaliseName(row.holderName) === holderName) ?? matchingPolicies[0]

  if (!policy) {
    return { ok: false, error: 'No policy matches that number with the selected insurer. Check the number and try again.' }
  }
  if (normaliseName(policy.holderName) !== holderName) {
    return { ok: false, error: 'The name does not match the policy record. Enter the name exactly as on the policy.' }
  }
  if (policy.dateOfBirth !== input.dateOfBirth) {
    return { ok: false, error: 'The date of birth does not match the policy record.' }
  }
  const digits = input.mobile.replace(/\D/g, '')
  if (digits.length !== 10 || digits.slice(-4) !== policy.mobile.slice(-4)) {
    return { ok: false, error: 'The mobile number does not match the number registered on the policy.' }
  }

  return { ok: true, policy, aadhaar: policy.aadhaarLast4 ? maskAadhaar(policy.aadhaarLast4) : 'Unavailable' }
}

export type Otp = { code: string; issuedAt: number; attempts: number; expiresInMs: number }

export function createOtp(expiresInMs = 5 * 60 * 1000): Otp {
  const code = String(Math.floor(100000 + Math.random() * 900000))
  return { code, issuedAt: Date.now(), attempts: 0, expiresInMs }
}

export type OtpCheck = { ok: true } | { ok: false; error: string }

export function checkOtp(otp: Otp, entered: string, now = Date.now()): OtpCheck {
  if (now - otp.issuedAt > otp.expiresInMs) {
    return { ok: false, error: 'This code has expired. Send a new code.' }
  }
  if (otp.attempts >= 3) {
    return { ok: false, error: 'Too many wrong attempts. Send a new code.' }
  }
  if (entered.replace(/\D/g, '') !== otp.code) {
    return { ok: false, error: `That code is not correct. ${2 - otp.attempts} tries left.` }
  }
  return { ok: true }
}

export function remainingCover(policy: Policy): number {
  return Math.max(policy.sumInsured - policy.usedAmount, 0)
}

export function newClaimId(existing: Claim[]): string {
  const year = new Date().getFullYear()
  const used = existing
    .map((claim) => Number(claim.id.split('-').pop()))
    .filter((value) => Number.isFinite(value))
  const next = String(Math.max(0, ...used) + 1).padStart(4, '0')
  return `CLM-${year}-${next}`
}

export function progressOf(status: ClaimStatus): number {
  if (status === 'rejected') return 1 / statusFlow.length
  return (statusFlow.indexOf(status) + 1) / statusFlow.length
}

export function nextStatus(status: ClaimStatus): ClaimStatus | null {
  if (status === 'rejected' || status === 'settled') return null
  const index = statusFlow.indexOf(status)
  return statusFlow[index + 1] ?? null
}

export function statusNote(status: ClaimStatus, claim: Claim): string {
  const insurer = findInsurer(claim.insurerCode)?.name ?? 'the insurer'
  const hospital = findHospital(claim.hospitalId)?.name ?? 'the hospital'
  switch (status) {
    case 'submitted':
      return `Claim received and queued for identity and document checks.`
    case 'verifying':
      return `Policy data matched. Documents from ${hospital} are being checked.`
    case 'insurer_review':
      return `Sent to ${insurer}. A claims officer is reviewing the treatment and the bill.`
    case 'approved':
      return `${insurer} approved ${formatMoney(Math.round(claim.amount * 0.9))} of the ${formatMoney(claim.amount)} claimed.`
    case 'settled':
      return `Payment sent to the hospital account. Settlement reference ${claim.settlementRef ?? 'pending'}.`
    case 'rejected':
      return 'The claim was rejected. The reason is listed in the decision letter.'
  }
}

export function eventFor(claim: Claim, status: ClaimStatus, at = new Date().toISOString()): ClaimEvent {
  return { status, at, note: statusNote(status, claim) }
}
