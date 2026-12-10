export const subscriptionTerms = {
  version: '2.5',
  effectiveDate: '2026-09-05',
  effectiveDateLabel: '5 September 2026',
  title: 'GUARDEMAR — General Terms and Conditions of Service',
  sha256: '7bdf2ed911c1c6f312e20a985c8e40ddc09af5b7e401925a9c3ffd49d6bf76fd',
  canonicalPath: 'legal/guardemar-general-terms-v2.5.md',
} as const

export const feeSchedule = {
  effectiveDate: '2026-11-23',
  effectiveDateLabel: '23 November 2026',
  title: 'GUARDEMAR — Fee Schedule',
  sha256: '7b73b3440d41d2e82a17b0c547f07b1427d26e65ba4180a36f2942dc43d69c89',
  canonicalPath: 'legal/guardemar-fee-schedule-2026-11-23.md',
} as const

// Superseded schedule. Governs Service Orders accepted before 23 November 2026.
// Draft only. Not seeded as the live fee schedule and not offered for acceptance.
// Counsel must review both documents before either is published or used.
export const draftServiceTerms = {
  version: '3.0-draft',
  status: 'draft',
  prepared: '2026-12-10',
  lawyerReviewRequired: true,
  title: 'GUARDEMAR — General Terms and Conditions of Service',
  sha256: '2327f8c859b7f1e128fe89605a0b720f0676adce31ed68d10bc3586c766f59aa',
  canonicalPath: 'legal/guardemar-general-terms-v3.0-draft.md',
} as const

export const draftFeeSchedule = {
  status: 'draft',
  prepared: '2026-12-10',
  lawyerReviewRequired: true,
  title: 'GUARDEMAR — Fee Schedule',
  sha256: '6b42a844898b6e41f1ed9cc4faf95c3c97e56426859c2c604287a6f2cbb8c725',
  canonicalPath: 'legal/guardemar-fee-schedule-2026-12-10-draft.md',
} as const

export const previousFeeSchedule = {
  effectiveDate: '2026-09-05',
  sha256: '0f41a94e894cb6a60af6bd87a433688107a6ae774bf83d420dfc1f0c179a483b',
  canonicalPath: 'legal/guardemar-fee-schedule-2026-09-05.md',
} as const

export const subscriptionPlans = {
  care: {
    code: 'care',
    name: 'GUARDEMAR CARE',
    monthlyAmount: 8_130,
    annualListAmount: 97_560,
    yearlyAmount: 87_804,
    annualDiscountAmount: 9_756,
    frequency: 'One documented visit per month',
    scope: ['Secure key holding', 'Interior and exterior visual inspection', 'Doors and windows check', 'Signs of forced entry or visible damage', 'Visible water leak and plumbing checks', 'Electricity status', 'Humidity, damp and mould indicators', 'Ceiling and wall inspection', 'Bathrooms and toilets', 'Mail collection and check', 'Inspection photographs', 'Digital visit report', 'Notification of detected issues'],
  },
  care_plus: {
    code: 'care_plus',
    name: 'GUARDEMAR CARE+',
    monthlyAmount: 14_634,
    annualListAmount: 175_608,
    yearlyAmount: 158_047,
    annualDiscountAmount: 17_561,
    frequency: 'Two documented visits per month',
    scope: ['Everything included in CARE', 'Property ventilation where appropriate', 'Running taps and flushing toilets', 'Drain checks', 'Air-conditioning visual or function check where agreed', 'Garden irrigation visual check', 'Pool condition visual check', 'Gate and exterior access check', 'Appliance visual check', 'Enhanced photo reporting', 'Contractor access coordination', 'Pre-arrival property check', 'Priority issue reporting', 'One post-severe-weather visual inspection where operationally applicable'],
  },
  complete: {
    code: 'complete',
    name: 'GUARDEMAR COMPLETE',
    monthlyAmount: 24_390,
    annualListAmount: 292_680,
    yearlyAmount: 263_412,
    annualDiscountAmount: 29_268,
    frequency: 'A minimum of one documented visit per week',
    scope: ['Everything included in CARE+', 'Priority response', 'Enhanced maintenance oversight', 'Contractor coordination', 'Delivery or access assistance by arrangement', 'Mail management', 'Arrival preparation coordination', 'Preventive maintenance reminders', 'Monthly property condition summary', 'Priority post-weather inspection', 'Higher service priority'],
  },
} as const

export type SubscriptionPlanCode = keyof typeof subscriptionPlans
export type SubscriptionBillingInterval = 'month' | 'year'

export const annualDiscountPercent = 10
export const subscriptionCurrency = 'EUR'

// New CARE / CARE+ / COMPLETE sales are closed. Existing accepted service
// orders, webhooks and the billing portal for those orders stay available.
// Archived Stripe prices are tolerated for an order that has already activated
// (see stripe-webhook.mts: requireActive is false once activated_at is set).
export const legacyPlanSalesOpen = false

export const subscriptionVat = {
  displayName: 'IVA',
  description: 'Portugal VAT 23% — GUARDEMAR services',
  percentage: 23,
  inclusive: false,
  country: 'PT',
  taxType: 'vat',
} as const

export const billingCopy = {
  month: '12-month service agreement billed monthly in advance.',
  year: '12-month service agreement billed annually in advance. Save 10% compared with twelve monthly payments.',
} as const

export const annexCAcknowledgementKeys = [
  'scope',
  'propertyResponsibility',
  'accessMeans',
  'contractors',
  'insurance',
  'baselineCondition',
  'conditionsPrecedent',
  'contractTerm',
  'recurringAuthority',
  'annualDiscount',
  'nonPayment',
  'earlyTermination',
  'liability',
] as const

export type AnnexCAcknowledgementKey = typeof annexCAcknowledgementKeys[number]

export function parseAnnexCAcknowledgements(documentText: string) {
  const annex = documentText.split('## Annex C — Client acknowledgements')[1]?.split('\n---')[0]
  const lines = annex?.split('\n').filter((line) => line.startsWith('- **')) ?? []
  if (lines.length !== annexCAcknowledgementKeys.length) return []
  return lines.map((line, index) => ({
    key: annexCAcknowledgementKeys[index],
    text: line.slice(2).trim(),
    displayText: line.slice(2).trim().replaceAll('**', ''),
  }))
}

export function extractClause(documentText: string, clauseNumber: string) {
  return documentText.split('\n').find((line) => line.startsWith(`${clauseNumber}. `)) ?? ''
}

export function extractFeeScheduleTaxStatement(documentText: string) {
  return documentText.split('\n').find((line) => line.startsWith('All amounts are exclusive of VAT')) ?? ''
}


export function formatEuro(cents: number) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: subscriptionCurrency }).format(cents / 100)
}

export function selectedAmount(planCode: SubscriptionPlanCode, billingInterval: SubscriptionBillingInterval) {
  const plan = subscriptionPlans[planCode]
  return billingInterval === 'month' ? plan.monthlyAmount : plan.yearlyAmount
}

export function calculateTaxAmount(netAmount: number, percentage: number) {
  const scaledPercentage = Math.round(percentage * 10_000)
  return Math.round((netAmount * scaledPercentage) / 1_000_000)
}
