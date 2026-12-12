import { describe, expect, test } from 'bun:test'

import { checkOtp, createOtp, nextStatus, progressOf, verifyIdentity } from '../src/lib/claims'
import { insurers, marketTotal } from '../src/data/reference'

const star = {
  insurerCode: 'STAR',
  policyNo: 'SH/2024/0088231',
  name: 'Ananya Sharma',
  dateOfBirth: '1991-04-18',
  mobile: '9820014477',
}

describe('identity match', () => {
  test('accepts the correct record', () => {
    const result = verifyIdentity(star)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.policy.policyNo).toBe('SH/2024/0088231')
  })

  test('ignores letter case and stray spaces in the name', () => {
    expect(verifyIdentity({ ...star, name: '  ananya   sharma ' }).ok).toBe(true)
  })

  test('rejects a wrong date of birth', () => {
    const result = verifyIdentity({ ...star, dateOfBirth: '1991-04-19' })
    expect(result.ok).toBe(false)
  })

  test('rejects a wrong mobile number', () => {
    const result = verifyIdentity({ ...star, mobile: '9820014478' })
    expect(result.ok).toBe(false)
  })

  test('rejects a policy number from another insurer', () => {
    const result = verifyIdentity({ ...star, insurerCode: 'HDFC' })
    expect(result.ok).toBe(false)
  })

  test('rejects a missing policy number', () => {
    expect(verifyIdentity({ ...star, policyNo: 'SH/0000/000' }).ok).toBe(false)
  })
})

describe('one-time code', () => {
  test('accepts the issued code once', () => {
    const otp = createOtp()
    expect(checkOtp(otp, otp.code).ok).toBe(true)
  })

  test('rejects a wrong code', () => {
    const otp = createOtp()
    const wrong = otp.code === '000000' ? '111111' : '000000'
    expect(checkOtp(otp, wrong).ok).toBe(false)
  })

  test('rejects an expired code', () => {
    const otp = createOtp(1000)
    expect(checkOtp(otp, otp.code, otp.issuedAt + 2000).ok).toBe(false)
  })

  test('stops after three wrong tries', () => {
    const otp = { ...createOtp(), attempts: 3 }
    expect(checkOtp(otp, otp.code).ok).toBe(false)
  })
})

describe('status flow', () => {
  test('moves one stage at a time and stops at settled', () => {
    expect(nextStatus('submitted')).toBe('verifying')
    expect(nextStatus('approved')).toBe('settled')
    expect(nextStatus('settled')).toBeNull()
    expect(nextStatus('rejected')).toBeNull()
  })

  test('rejected never shows full progress', () => {
    expect(progressOf('rejected')).toBeLessThan(1)
  })
})

describe('reference data', () => {
  test('holds all 31 insurers and the workbook total', () => {
    expect(insurers).toHaveLength(31)
    const sum = insurers.reduce((total, insurer) => total + insurer.premiumLakh, 0)
    expect(Math.round(sum)).toBe(Math.round(marketTotal.premiumLakh))
  })
})
