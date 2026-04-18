import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FileText, Handshake, FileSignature, ChevronRight, ChevronLeft, Download, Printer,
  Copy, Trash2, Eye, Save, Vault, Scale, Wand2, Lightbulb,
  AlertTriangle, CheckCircle2, Home, Users, Sparkles,
} from 'lucide-react'
import { toast } from '../../lib/toast'

type ContractType = 'purchase' | 'assignment' | 'jv'

interface ContractFormData {
  contractType: ContractType
  propertyAddress: string
  propertyCity: string
  propertyState: string
  propertyZip: string
  propertyCounty: string
  propertyApn: string
  sellerName: string
  sellerPhone: string
  sellerEmail: string
  buyerName: string
  andOrAssigns: boolean
  buyerEntity: string
  buyerPhone: string
  buyerEmail: string
  purchasePrice: string
  emdAmount: string
  inspectionDays: string
  closingDate: string
  titleCompany: string
  assignmentFee: string
  endBuyerName: string
  endBuyerEntity: string
  jvPartnerName: string
  jvPartnerEntity: string
  jvSplitYou: string
  jvSplitPartner: string
  jvRoleYou: string
  jvRolePartner: string
  effectiveDate: string
}

interface SavedContract {
  id: string
  createdAt: number
  title: string
  type: ContractType
  state: string
  data: ContractFormData
  body: string
}

const VAULT_KEY = 'ftc_contract_engine_vault_v1'

const STEPS = [
  { id: 1, label: 'Contract Type', icon: FileText },
  { id: 2, label: 'Property Details', icon: Home },
  { id: 3, label: 'Parties & Terms', icon: Users },
  { id: 4, label: 'Preview & Download', icon: Eye },
] as const

const PRO_TIPS: Record<number, string[]> = {
  1: [
    'Not sure which type? Start with a Purchase Agreement — then add an Assignment once you line up your end buyer.',
    'Use a JV Agreement when a partner brings the deal and you bring the buyer list — split the fee fairly.',
    'The Assignment of Contract transfers your equitable interest to the end buyer in exchange for a fee.',
  ],
  2: [
    'Double-check the APN/parcel number — title companies hate mismatches.',
    'The county is required for recording purposes — don\'t skip it.',
    'Address typos are the #1 reason deals die at title. Verify twice.',
  ],
  3: [
    'Always include "and/or assigns" after your buyer name — that\'s what makes the deal assignable.',
    'Inspection period gives you an escape hatch. 7-14 days is standard in most markets.',
    'EMD of $10-$100 is common in wholesale. Higher shows seriousness without real risk.',
  ],
  4: [
    'Print to PDF from the browser for a clean, portable copy.',
    'Save to My Vault so you can pull it up from any device later.',
    'Copy the text and paste into DocuSign or PandaDoc for e-signatures.',
  ],
}

interface StateLaw {
  code: string
  name: string
  status: 'green' | 'yellow' | 'red'
  headline: string
  licenseRequired: string
  assignmentAllowed: string
  disclosures: string
  keyRules: string[]
  alert: string
}

const STATE_LAWS: StateLaw[] = [
  {
    code: 'TX', name: 'Texas', status: 'yellow',
    headline: 'HB 1228 requires specific marketing disclosures',
    licenseRequired: 'No license for assignments. License required if you market the property itself.',
    assignmentAllowed: 'Yes — fully legal with proper disclosure',
    disclosures: 'Must include: "I am marketing my equitable interest in this property, not the property itself." on all advertising.',
    keyRules: [
      'Add equitable-interest disclosure to every ad',
      'Never market a property you don\'t have under contract',
      'Close through a title company, not directly with buyer',
      'TREC license triggered if you double-close without disclosure',
    ],
    alert: 'Texas HB 1228 — add the equitable-interest disclosure to every piece of marketing. This is mandatory.',
  },
  {
    code: 'FL', name: 'Florida', status: 'green',
    headline: 'Wholesale-friendly with active investor market',
    licenseRequired: 'No license required for assignments',
    assignmentAllowed: 'Yes — widely practiced and legal',
    disclosures: 'Standard seller property disclosure. Assignment fees should be disclosed at closing.',
    keyRules: [
      'Use "and/or assigns" in every contract',
      'Disclose assignment fee to title company',
      'Florida bar has ruled drafting contracts may be UPL — use attorney-reviewed templates',
      'Don\'t give legal advice to sellers',
    ],
    alert: 'Florida is wholesaler-friendly. Just don\'t give legal advice or draft custom contracts — use vetted templates.',
  },
  {
    code: 'GA', name: 'Georgia', status: 'green',
    headline: 'Investor-friendly with quick closings',
    licenseRequired: 'No license required for assignments',
    assignmentAllowed: 'Yes — one of the easiest states to wholesale',
    disclosures: 'Standard disclosures; no specific wholesale statute',
    keyRules: [
      'Assignment process is straightforward',
      'Atlanta is a top-5 wholesale market',
      'Quick foreclosure timelines favor investors',
      'Use "and/or assigns" and you\'re set',
    ],
    alert: 'Georgia is green-light. Standard assignment practices apply — no special tripwires.',
  },
  {
    code: 'OH', name: 'Ohio', status: 'green',
    headline: 'Very wholesaler-friendly — low prices, active buyers',
    licenseRequired: 'No license required',
    assignmentAllowed: 'Yes — assignments are standard practice',
    disclosures: 'Seller property disclosure form is required',
    keyRules: [
      'Cleveland, Columbus, and Cincinnati all have strong buyer pools',
      'Attach the SPDF to every contract',
      'Low property prices mean lots of volume opportunities',
      'Use "and/or assigns" and assign through title',
    ],
    alert: 'Ohio is green-light. Just make sure the seller\'s disclosure form is attached to every contract.',
  },
  {
    code: 'MI', name: 'Michigan', status: 'green',
    headline: 'No attorney required at closing',
    licenseRequired: 'No license required',
    assignmentAllowed: 'Yes — widely practiced',
    disclosures: 'Seller Disclosure Statement required',
    keyRules: [
      'Detroit is one of the most active wholesale markets',
      'No attorney needed — title companies close',
      'Low median price creates strong margins',
      'Include Seller Disclosure Statement',
    ],
    alert: 'Michigan is green-light. Detroit has a very active investor community and closings are title-company driven.',
  },
  {
    code: 'IL', name: 'Illinois', status: 'yellow',
    headline: 'Attorney-closing state with license nuances',
    licenseRequired: 'Conditional — understand IL Real Estate License Act exemptions',
    assignmentAllowed: 'Yes — with attorney involvement',
    disclosures: 'Residential Real Property Disclosure Report; lead-based paint disclosure',
    keyRules: [
      'Illinois requires an attorney at closing',
      'Recent AG guidance scrutinizes repeat wholesalers',
      'Chicago is still a top market — use an attorney',
      'Don\'t advertise properties without being under contract',
    ],
    alert: 'Illinois — attorney required at closing. Consult a real estate attorney before your first deal in this state.',
  },
  {
    code: 'NC', name: 'North Carolina', status: 'yellow',
    headline: 'NCREC has weighed in on wholesale activity',
    licenseRequired: 'Conditional — marketing activity may require license',
    assignmentAllowed: 'Yes — if you are assigning a contract, not marketing the property',
    disclosures: 'Residential Property Disclosure Statement',
    keyRules: [
      'Do NOT market the property itself — market only your interest',
      'Charlotte and Raleigh-Durham are strong markets',
      'NC Real Estate Commission has published guidance — read it',
      'Attorney-closing state',
    ],
    alert: 'NCREC has stated marketing a property without a license can be a violation. Stick to marketing your equitable interest only.',
  },
  {
    code: 'TN', name: 'Tennessee', status: 'green',
    headline: 'Wholesaler-friendly with top-5 wholesale markets',
    licenseRequired: 'No license required for assignments',
    assignmentAllowed: 'Yes — standard practice',
    disclosures: 'Residential Property Condition Disclosure',
    keyRules: [
      'Nashville and Memphis are two of the best wholesale markets nationally',
      'Large inventory of investor-grade properties',
      'Use "and/or assigns" and assign through title',
      'Growing but still friendly to wholesalers',
    ],
    alert: 'Tennessee is green-light. Nashville and Memphis have huge investor activity — easy entry market.',
  },
  {
    code: 'MO', name: 'Missouri', status: 'green',
    headline: 'No specific wholesale legislation',
    licenseRequired: 'No license required',
    assignmentAllowed: 'Yes — fully legal',
    disclosures: 'Standard seller disclosures',
    keyRules: [
      'Kansas City and St. Louis are strong wholesale markets',
      'Very investor-friendly with few restrictions',
      'Low prices create strong margins',
      'Use "and/or assigns" and close through title',
    ],
    alert: 'Missouri is green-light. No special legislation targeting wholesalers — one of the easiest states to operate in.',
  },
  {
    code: 'AZ', name: 'Arizona', status: 'green',
    headline: 'One of the most wholesaler-friendly states',
    licenseRequired: 'No license required',
    assignmentAllowed: 'Yes — widely practiced',
    disclosures: 'SPDS (Seller\'s Property Disclosure Statement) required',
    keyRules: [
      'Phoenix and Tucson are top investor markets',
      'Always attach the SPDS to the contract',
      'Disclose equitable interest to all parties',
      'No cooling-off period on investment properties',
    ],
    alert: 'Arizona is green-light. Just make sure the SPDS (Seller\'s Property Disclosure Statement) is attached.',
  },
]

const US_STATES = [
  'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia',
  'Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota',
  'Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota',
  'Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia',
  'Washington','West Virginia','Wisconsin','Wyoming',
]

function stateToCode(stateName: string): string | null {
  const match: Record<string, string> = {
    Texas: 'TX', Florida: 'FL', Georgia: 'GA', Ohio: 'OH', Michigan: 'MI',
    Illinois: 'IL', 'North Carolina': 'NC', Tennessee: 'TN', Missouri: 'MO', Arizona: 'AZ',
  }
  return match[stateName] ?? null
}

function emptyForm(): ContractFormData {
  return {
    contractType: 'purchase',
    propertyAddress: '', propertyCity: '', propertyState: '', propertyZip: '', propertyCounty: '', propertyApn: '',
    sellerName: '', sellerPhone: '', sellerEmail: '',
    buyerName: '', andOrAssigns: true, buyerEntity: '', buyerPhone: '', buyerEmail: '',
    purchasePrice: '', emdAmount: '100', inspectionDays: '10', closingDate: '', titleCompany: '',
    assignmentFee: '', endBuyerName: '', endBuyerEntity: '',
    jvPartnerName: '', jvPartnerEntity: '', jvSplitYou: '50', jvSplitPartner: '50',
    jvRoleYou: 'Locator & Contract Holder', jvRolePartner: 'Buyer-side Disposition',
    effectiveDate: new Date().toISOString().slice(0, 10),
  }
}

function f(v: string, fallback = '______________'): string {
  return v && v.trim().length > 0 ? v : fallback
}

function fDollar(v: string, fallback = '______________'): string {
  if (!v) return fallback
  const num = Number(v.replace(/[^0-9.]/g, ''))
  if (!num || Number.isNaN(num)) return fallback
  return num.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

function buyerDisplay(data: ContractFormData): string {
  const base = f(data.buyerName, '______________')
  if (data.andOrAssigns && data.buyerName) return `${data.buyerName} and/or assigns`
  if (data.andOrAssigns) return `${base} and/or assigns`
  return base
}

function generatePurchase(data: ContractFormData): string {
  return `WHOLESALE REAL ESTATE PURCHASE AND SALE AGREEMENT

STATE OF ${f(data.propertyState, '______________').toUpperCase()}

This Purchase and Sale Agreement ("Agreement") is made effective
as of ${f(data.effectiveDate)}, by and between:

SELLER
Name:       ${f(data.sellerName)}
Phone:      ${f(data.sellerPhone)}
Email:      ${f(data.sellerEmail)}

BUYER
Name:       ${buyerDisplay(data)}
Entity:     ${f(data.buyerEntity)}
Phone:      ${f(data.buyerPhone)}
Email:      ${f(data.buyerEmail)}

────────────────────────────────────────────────────────────
1. PROPERTY
────────────────────────────────────────────────────────────
Address:    ${f(data.propertyAddress)}
City:       ${f(data.propertyCity)}
County:     ${f(data.propertyCounty)}
State:      ${f(data.propertyState)}
Zip:        ${f(data.propertyZip)}
APN:        ${f(data.propertyApn)}
(the "Property")

────────────────────────────────────────────────────────────
2. PURCHASE PRICE
────────────────────────────────────────────────────────────
Purchase Price:          ${fDollar(data.purchasePrice)}
Earnest Money Deposit:   ${fDollar(data.emdAmount)}
EMD held by:             ${f(data.titleCompany, 'Title / Escrow Company')}
EMD shall be applied to the purchase price at closing and is
refundable during the Inspection Period.

────────────────────────────────────────────────────────────
3. ASSIGNMENT
────────────────────────────────────────────────────────────
Buyer shall have the right to assign this Agreement, in whole
or in part, to any third party without the prior written
consent of Seller. Seller acknowledges that Buyer may earn an
assignment fee, paid through the closing/title company. The
assignment fee shall not reduce the net proceeds to Seller.

────────────────────────────────────────────────────────────
4. INSPECTION / DUE DILIGENCE
────────────────────────────────────────────────────────────
Buyer shall have ${f(data.inspectionDays, '__')} calendar days from the effective
date ("Inspection Period") to perform inspections, obtain
financing, and complete due diligence at Buyer's sole expense.
If Buyer is unsatisfied for ANY reason, Buyer may terminate
this Agreement by written notice before expiration of the
Inspection Period and the EMD shall be refunded in full.

────────────────────────────────────────────────────────────
5. AS-IS CONDITION
────────────────────────────────────────────────────────────
The Property is sold AS-IS, WHERE-IS, with all faults. Seller
makes no representations or warranties regarding the condition
of the Property. Buyer shall rely solely on Buyer's own
inspection and investigation.

────────────────────────────────────────────────────────────
6. TITLE AND CLOSING
────────────────────────────────────────────────────────────
(a) Seller shall convey marketable title by general warranty
    deed (or deed required by state law), free of liens and
    encumbrances.
(b) Closing shall occur on or before ${f(data.closingDate, '______________')}.
(c) Closing shall be conducted by ${f(data.titleCompany, 'the Title Company named above')}.
(d) Seller shall provide a standard owner's title policy.

────────────────────────────────────────────────────────────
7. CLOSING COSTS
────────────────────────────────────────────────────────────
Seller pays: deed preparation, transfer taxes (if any), title
insurance premium, payoff of existing liens, HOA estoppel.
Buyer pays: recording fees, Buyer's closing costs, and any
additional endorsements requested by Buyer.

────────────────────────────────────────────────────────────
8. POSSESSION
────────────────────────────────────────────────────────────
Seller shall deliver possession at closing, free of tenants
unless otherwise agreed in writing.

────────────────────────────────────────────────────────────
9. DEFAULT AND REMEDIES
────────────────────────────────────────────────────────────
If Buyer defaults, Seller may retain the EMD as liquidated
damages as Seller's sole remedy. If Seller defaults, Buyer may
(a) receive the EMD back in full, (b) seek specific performance,
or (c) pursue any other remedy available at law.

────────────────────────────────────────────────────────────
10. DISCLOSURES & SIGNATURES
────────────────────────────────────────────────────────────
Buyer is a wholesaler and may market an equitable interest in
this Agreement. Seller acknowledges this disclosure.

SELLER:  ________________________________  Date: __________
         ${f(data.sellerName)}

BUYER:   ________________________________  Date: __________
         ${buyerDisplay(data)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by the Flip The Contract Engine
This document is for educational purposes. Consult an attorney.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`
}

function generateAssignment(data: ContractFormData): string {
  return `ASSIGNMENT OF REAL ESTATE PURCHASE AND SALE AGREEMENT

STATE OF ${f(data.propertyState, '______________').toUpperCase()}

This Assignment of Purchase and Sale Agreement ("Assignment")
is made effective as of ${f(data.effectiveDate)}, by and between:

ASSIGNOR
Name:       ${f(data.buyerName)}
Entity:     ${f(data.buyerEntity)}
Phone:      ${f(data.buyerPhone)}
Email:      ${f(data.buyerEmail)}

ASSIGNEE (END BUYER)
Name:       ${f(data.endBuyerName)}
Entity:     ${f(data.endBuyerEntity)}

────────────────────────────────────────────────────────────
1. UNDERLYING AGREEMENT
────────────────────────────────────────────────────────────
Assignor has entered into a Purchase and Sale Agreement (the
"Original Agreement") with ${f(data.sellerName)} ("Original Seller")
dated ${f(data.effectiveDate)}, for the purchase of the property
located at:

  ${f(data.propertyAddress)}
  ${f(data.propertyCity)}, ${f(data.propertyState)} ${f(data.propertyZip)}
  APN: ${f(data.propertyApn)}

(the "Property"), at a purchase price of ${fDollar(data.purchasePrice)}.

────────────────────────────────────────────────────────────
2. ASSIGNMENT OF EQUITABLE INTEREST
────────────────────────────────────────────────────────────
Assignor hereby assigns, transfers, and conveys to Assignee all
of Assignor's right, title, and interest in and to the Original
Agreement — including Assignor's equitable interest in the
Property — and Assignee hereby accepts such assignment and
assumes all obligations of Assignor under the Original Agreement.

────────────────────────────────────────────────────────────
3. ASSIGNMENT FEE
────────────────────────────────────────────────────────────
In consideration of this Assignment, Assignee shall pay to
Assignor a non-refundable assignment fee of:

  ASSIGNMENT FEE: ${fDollar(data.assignmentFee)}

The assignment fee shall be paid at closing through the escrow
/ title company named in the Original Agreement and shall be
disbursed to Assignor from closing proceeds. The assignment fee
is in addition to the purchase price paid to Original Seller.

────────────────────────────────────────────────────────────
4. EMD REIMBURSEMENT
────────────────────────────────────────────────────────────
Assignee shall reimburse Assignor for the earnest money deposit
of ${fDollar(data.emdAmount)} previously deposited under the Original Agreement.
Reimbursement shall occur upon execution of this Assignment OR
at closing, as agreed by the parties.

────────────────────────────────────────────────────────────
5. REPRESENTATIONS OF ASSIGNOR
────────────────────────────────────────────────────────────
Assignor represents that (a) the Original Agreement is in full
force and effect, (b) Assignor has not previously assigned its
rights, and (c) Assignor has the right to assign under the
terms of the Original Agreement.

────────────────────────────────────────────────────────────
6. ASSIGNEE ASSUMES ALL RISK
────────────────────────────────────────────────────────────
Assignee acknowledges that Assignee has conducted its own due
diligence or has waived the right to do so. Assignee accepts
the Property AS-IS and assumes all obligations and risks under
the Original Agreement.

────────────────────────────────────────────────────────────
7. NO LEGAL / TAX ADVICE
────────────────────────────────────────────────────────────
Assignor is not a licensed real estate broker, attorney, or
tax advisor. Each party has been advised to consult with
independent professionals before signing.

────────────────────────────────────────────────────────────
8. SIGNATURES
────────────────────────────────────────────────────────────
ASSIGNOR:  ______________________________  Date: __________
           ${f(data.buyerName)}

ASSIGNEE:  ______________________________  Date: __________
           ${f(data.endBuyerName)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by the Flip The Contract Engine
This document is for educational purposes. Consult an attorney.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`
}

function generateJV(data: ContractFormData): string {
  return `JOINT VENTURE AGREEMENT (REAL ESTATE WHOLESALE)

STATE OF ${f(data.propertyState, '______________').toUpperCase()}

This Joint Venture Agreement ("JV Agreement") is made effective
as of ${f(data.effectiveDate)}, by and between:

PARTY A
Name:       ${f(data.buyerName)}
Entity:     ${f(data.buyerEntity)}
Role:       ${f(data.jvRoleYou, 'Locator & Contract Holder')}
Split:      ${f(data.jvSplitYou, '50')}%

PARTY B
Name:       ${f(data.jvPartnerName)}
Entity:     ${f(data.jvPartnerEntity)}
Role:       ${f(data.jvRolePartner, 'Buyer-side Disposition')}
Split:      ${f(data.jvSplitPartner, '50')}%

────────────────────────────────────────────────────────────
1. PURPOSE
────────────────────────────────────────────────────────────
The parties enter into this JV Agreement for the single
purpose of jointly wholesaling (by assignment or double-close)
the property located at:

  ${f(data.propertyAddress)}
  ${f(data.propertyCity)}, ${f(data.propertyState)} ${f(data.propertyZip)}

(the "Property"), currently under contract at a purchase
price of ${fDollar(data.purchasePrice)}.

────────────────────────────────────────────────────────────
2. ROLES AND RESPONSIBILITIES
────────────────────────────────────────────────────────────
Party A shall: ${f(data.jvRoleYou, 'source the deal, hold the contract, coordinate title.')}

Party B shall: ${f(data.jvRolePartner, 'market to cash-buyer list, source the end buyer, negotiate fee.')}

Both parties shall act in good faith, share information in a
timely manner, and not circumvent one another on this deal.

────────────────────────────────────────────────────────────
3. FEE SPLIT
────────────────────────────────────────────────────────────
Net profit from the transaction (after closing costs, title
fees, and EMD reimbursement) shall be split as follows:

  Party A (${f(data.buyerName)}):      ${f(data.jvSplitYou, '50')}%
  Party B (${f(data.jvPartnerName)}):  ${f(data.jvSplitPartner, '50')}%

Fees shall be paid directly from the closing/title company at
funding, with a signed settlement statement for both parties.

────────────────────────────────────────────────────────────
4. NON-CIRCUMVENT
────────────────────────────────────────────────────────────
Neither party shall contact the other party's buyer, seller,
or introduced contact for the purpose of circumventing this
JV Agreement on this deal or on any substantially related
transaction for a period of twelve (12) months from the
effective date.

────────────────────────────────────────────────────────────
5. EXPENSES
────────────────────────────────────────────────────────────
Each party shall bear its own marketing and travel expenses
unless otherwise agreed in writing. Hard costs required for
closing (e.g. EMD, title fees) shall be reconciled from the
closing proceeds before the split in Section 3 is applied.

────────────────────────────────────────────────────────────
6. DEAL FAILURE
────────────────────────────────────────────────────────────
If the deal does not close, neither party owes the other any
fee. EMD is recovered according to the Original Agreement.

────────────────────────────────────────────────────────────
7. DISPUTE RESOLUTION
────────────────────────────────────────────────────────────
Any dispute shall first be addressed through good-faith
negotiation. Failing resolution within 30 days, the parties
shall submit to binding arbitration in ${f(data.propertyState)}.

────────────────────────────────────────────────────────────
8. NO PARTNERSHIP
────────────────────────────────────────────────────────────
This JV Agreement is limited to the Property listed in Section
1. It does not create a general partnership, agency, or
ongoing business relationship between the parties.

────────────────────────────────────────────────────────────
9. SIGNATURES
────────────────────────────────────────────────────────────
PARTY A:  ______________________________  Date: __________
          ${f(data.buyerName)}

PARTY B:  ______________________________  Date: __________
          ${f(data.jvPartnerName)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by the Flip The Contract Engine
This document is for educational purposes. Consult an attorney.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`
}

function generateContract(data: ContractFormData): string {
  if (data.contractType === 'assignment') return generateAssignment(data)
  if (data.contractType === 'jv') return generateJV(data)
  return generatePurchase(data)
}

function loadVault(): SavedContract[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(VAULT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(c => c && c.id && c.body)
  } catch {
    return []
  }
}

function saveVault(contracts: SavedContract[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(VAULT_KEY, JSON.stringify(contracts))
  } catch {
    toast.error('Could not save to vault — storage full?')
  }
}

function download(filename: string, body: string) {
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  halfWidth?: boolean
}

function Field({ label, value, onChange, placeholder, type = 'text', halfWidth }: FieldProps) {
  const [flash, setFlash] = useState(false)
  const prevRef = useRef(value)
  useEffect(() => {
    if (value && value !== prevRef.current) {
      setFlash(true)
      const t = setTimeout(() => setFlash(false), 500)
      return () => clearTimeout(t)
    }
    prevRef.current = value
  }, [value])
  return (
    <label style={{ display: 'block', gridColumn: halfWidth ? 'auto' : '1 / -1' }}>
      <span style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#9a918a', letterSpacing: '0.05em', marginBottom: 6, textTransform: 'uppercase' }}>
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`input-dark ${flash ? 'field-flash' : ''}`}
      />
    </label>
  )
}

function SelectField({ label, value, onChange, options, halfWidth }: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  halfWidth?: boolean
}) {
  const [flash, setFlash] = useState(false)
  const prevRef = useRef(value)
  useEffect(() => {
    if (value && value !== prevRef.current) {
      setFlash(true)
      const t = setTimeout(() => setFlash(false), 500)
      return () => clearTimeout(t)
    }
    prevRef.current = value
  }, [value])
  return (
    <label style={{ display: 'block', gridColumn: halfWidth ? 'auto' : '1 / -1' }}>
      <span style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#9a918a', letterSpacing: '0.05em', marginBottom: 6, textTransform: 'uppercase' }}>
        {label}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`input-dark ${flash ? 'field-flash' : ''}`}>
        <option value="">Select…</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}

function StatusPill({ status }: { status: 'green' | 'yellow' | 'red' }) {
  const cfg = {
    green: { bg: 'rgba(92,184,133,0.15)', color: '#5cb885', border: 'rgba(92,184,133,0.4)', label: 'GREEN — GO' },
    yellow: { bg: 'rgba(232,164,74,0.15)', color: '#e8a44a', border: 'rgba(232,164,74,0.4)', label: 'YELLOW — CAUTION' },
    red: { bg: 'rgba(224,80,80,0.15)', color: '#e05050', border: 'rgba(224,80,80,0.4)', label: 'RED — DANGER' },
  }[status]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em',
    }}>
      {cfg.label}
    </span>
  )
}

function StateLawAlert({ state }: { state: string }) {
  const code = stateToCode(state)
  const law = code ? STATE_LAWS.find(s => s.code === code) : null
  if (!law) return null
  const colorMap = {
    green: { bg: 'rgba(92,184,133,0.08)', border: 'rgba(92,184,133,0.3)', color: '#5cb885', icon: CheckCircle2 },
    yellow: { bg: 'rgba(232,164,74,0.08)', border: 'rgba(232,164,74,0.3)', color: '#e8a44a', icon: AlertTriangle },
    red: { bg: 'rgba(224,80,80,0.08)', border: 'rgba(224,80,80,0.3)', color: '#e05050', icon: AlertTriangle },
  } as const
  const c = colorMap[law.status]
  const Icon = c.icon
  return (
    <div className="animate-fade-in" style={{
      background: c.bg, border: `1px solid ${c.border}`, borderLeft: `3px solid ${c.color}`,
      borderRadius: 8, padding: '12px 14px', marginTop: 14,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <Icon size={14} color={c.color} />
        <span style={{ fontSize: 11, fontWeight: 700, color: c.color, letterSpacing: '0.05em' }}>
          {law.code} STATE LAW ALERT
        </span>
        <StatusPill status={law.status} />
      </div>
      <div style={{ fontSize: 12.5, color: '#d5cec7', lineHeight: 1.6 }}>
        {law.alert}
      </div>
    </div>
  )
}

export default function ContractEngine() {
  const [tab, setTab] = useState<'generate' | 'vault' | 'laws'>('generate')
  const [step, setStep] = useState(1)
  const [data, setData] = useState<ContractFormData>(() => emptyForm())
  const [vault, setVault] = useState<SavedContract[]>([])
  const [tipIdx, setTipIdx] = useState(0)
  const [vaultView, setVaultView] = useState<SavedContract | null>(null)
  const [lawDetailCode, setLawDetailCode] = useState<string | null>(null)

  useEffect(() => { setVault(loadVault()) }, [])

  useEffect(() => {
    setTipIdx(Math.floor(Math.random() * (PRO_TIPS[step]?.length ?? 1)))
  }, [step])

  const body = useMemo(() => generateContract(data), [data])

  function update<K extends keyof ContractFormData>(k: K, v: ContractFormData[K]) {
    setData(prev => ({ ...prev, [k]: v }))
  }

  function handleSaveToVault() {
    if (!data.propertyAddress && !data.sellerName && !data.buyerName) {
      toast.error('Fill in at least the property or party details first')
      return
    }
    const typeLabels: Record<ContractType, string> = {
      purchase: 'Purchase Agreement',
      assignment: 'Assignment of Contract',
      jv: 'JV Agreement',
    }
    const contract: SavedContract = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
      title: `${typeLabels[data.contractType]} — ${data.propertyAddress || data.propertyCity || 'Untitled'}`,
      type: data.contractType,
      state: data.propertyState || '—',
      data: { ...data },
      body,
    }
    const next = [contract, ...vault]
    setVault(next)
    saveVault(next)
    toast.success('Saved to My Vault')
  }

  function handleDeleteFromVault(id: string) {
    const next = vault.filter(c => c.id !== id)
    setVault(next)
    saveVault(next)
    if (vaultView?.id === id) setVaultView(null)
    toast.info('Removed from vault')
  }

  function handleCopy() {
    navigator.clipboard.writeText(body).then(
      () => toast.success('Contract copied to clipboard'),
      () => toast.error('Copy failed'),
    )
  }

  function handleDownload() {
    const typeLabels: Record<ContractType, string> = {
      purchase: 'Purchase_Agreement',
      assignment: 'Assignment_of_Contract',
      jv: 'JV_Agreement',
    }
    const slug = (data.propertyAddress || data.propertyCity || 'Draft').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 40)
    download(`${typeLabels[data.contractType]}_${slug}.txt`, body)
    toast.success('Downloaded')
  }

  function nextStep() { setStep(s => Math.min(4, s + 1)) }
  function prevStep() { setStep(s => Math.max(1, s - 1)) }

  return (
    <div>
      {/* Top tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
        {[
          { id: 'generate' as const, label: 'Generate', icon: Wand2, color: '#ff7e5f' },
          { id: 'vault' as const, label: 'My Vault', icon: Vault, color: '#ffb347' },
          { id: 'laws' as const, label: 'State Laws', icon: Scale, color: '#5ba3d9' },
        ].map(t => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 18px', borderRadius: 10,
                background: active ? `${t.color}22` : 'transparent',
                border: active ? `1px solid ${t.color}` : '1px solid #3d4e65',
                color: active ? t.color : '#9a918a',
                cursor: 'pointer', fontSize: 13, fontWeight: 600,
                transition: 'all 0.2s',
              }}
            >
              <Icon size={14} />
              {t.label}
              {t.id === 'vault' && vault.length > 0 && (
                <span style={{
                  background: active ? t.color : '#3d4e65', color: active ? '#000' : '#f5f0eb',
                  borderRadius: 999, padding: '1px 8px', fontSize: 11, fontWeight: 700,
                }}>{vault.length}</span>
              )}
            </button>
          )
        })}
      </div>

      {tab === 'generate' && (
        <div>
          {/* Stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 22, flexWrap: 'wrap' }}>
            {STEPS.map((s, i) => {
              const Icon = s.icon
              const active = step === s.id
              const done = step > s.id
              return (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center' }}>
                  <button
                    onClick={() => setStep(s.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 14px', borderRadius: 999,
                      background: active ? 'rgba(244,126,95,0.12)' : done ? 'rgba(92,184,133,0.08)' : 'transparent',
                      border: active ? '1px solid #ff7e5f' : done ? '1px solid rgba(92,184,133,0.3)' : '1px solid #3d4e65',
                      color: active ? '#ff7e5f' : done ? '#5cb885' : '#666',
                      cursor: 'pointer', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
                    }}
                  >
                    <span style={{
                      width: 22, height: 22, borderRadius: '50%',
                      background: active ? '#ff7e5f' : done ? '#5cb885' : '#3d4e65',
                      color: active || done ? '#000' : '#888',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                    }}>
                      {done ? <CheckCircle2 size={12} /> : s.id}
                    </span>
                    <Icon size={12} />
                    {s.label}
                  </button>
                  {i < STEPS.length - 1 && (
                    <div style={{ width: 18, height: 1, background: done ? '#5cb885' : '#3d4e65' }} />
                  )}
                </div>
              )
            })}
          </div>

          {/* Split Screen */}
          <div className="ce-split">
            {/* LEFT - FORM */}
            <div className="ce-form-panel">
              <div style={{
                background: '#1a2030', border: '1px solid #3d4e65', borderRadius: 12, padding: 20,
              }}>
                {step === 1 && (
                  <div>
                    <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.04em', color: '#f5f0eb', marginBottom: 4 }}>
                      Pick a Contract Type
                    </h3>
                    <p style={{ color: '#9a918a', fontSize: 13, marginBottom: 18 }}>
                      Choose what you're generating. You can change this later.
                    </p>
                    <div style={{ display: 'grid', gap: 12 }}>
                      {([
                        { id: 'purchase', icon: FileText, title: 'Purchase Agreement', color: '#ff7e5f',
                          desc: 'Full state-specific AS-IS contract with inspection period, EMD, and closing terms.' },
                        { id: 'assignment', icon: FileSignature, title: 'Assignment of Contract', color: '#ffb347',
                          desc: 'Transfer your equitable interest to an end buyer in exchange for an assignment fee.' },
                        { id: 'jv', icon: Handshake, title: 'JV Agreement', color: '#5ba3d9',
                          desc: 'Split fees and protect both partners on a shared deal. Defines roles and splits.' },
                      ] as { id: ContractType; icon: typeof FileText; title: string; color: string; desc: string }[]).map(opt => {
                        const Icon = opt.icon
                        const active = data.contractType === opt.id
                        return (
                          <button
                            key={opt.id}
                            onClick={() => update('contractType', opt.id)}
                            style={{
                              display: 'flex', gap: 14, alignItems: 'flex-start',
                              padding: 16, borderRadius: 10, textAlign: 'left',
                              background: active ? `${opt.color}14` : 'rgba(255,255,255,0.02)',
                              border: active ? `1px solid ${opt.color}` : '1px solid #3d4e65',
                              cursor: 'pointer', transition: 'all 0.2s',
                            }}
                          >
                            <div style={{
                              width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                              background: `${opt.color}22`, border: `1px solid ${opt.color}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: opt.color,
                            }}>
                              <Icon size={18} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, color: active ? opt.color : '#f5f0eb', letterSpacing: '0.04em' }}>
                                {opt.title}
                              </div>
                              <div style={{ fontSize: 12.5, color: '#9a918a', lineHeight: 1.6, marginTop: 2 }}>
                                {opt.desc}
                              </div>
                            </div>
                            {active && <CheckCircle2 size={18} color={opt.color} />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.04em', color: '#f5f0eb', marginBottom: 4 }}>
                      Property Details
                    </h3>
                    <p style={{ color: '#9a918a', fontSize: 13, marginBottom: 18 }}>
                      Everything a title company needs to pull the title commitment.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <Field label="Property Address" value={data.propertyAddress} onChange={v => update('propertyAddress', v)} placeholder="1234 Main St" />
                      <Field label="City" value={data.propertyCity} onChange={v => update('propertyCity', v)} placeholder="Houston" halfWidth />
                      <Field label="Zip" value={data.propertyZip} onChange={v => update('propertyZip', v)} placeholder="77002" halfWidth />
                      <SelectField label="State" value={data.propertyState} onChange={v => update('propertyState', v)} options={US_STATES} halfWidth />
                      <Field label="County" value={data.propertyCounty} onChange={v => update('propertyCounty', v)} placeholder="Harris" halfWidth />
                      <Field label="APN / Parcel #" value={data.propertyApn} onChange={v => update('propertyApn', v)} placeholder="123-456-789" />
                    </div>
                    <StateLawAlert state={data.propertyState} />
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.04em', color: '#f5f0eb', marginBottom: 4 }}>
                      Parties & Terms
                    </h3>
                    <p style={{ color: '#9a918a', fontSize: 13, marginBottom: 18 }}>
                      Who's on the deal, and what are the dollars.
                    </p>

                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, color: '#ffb347', letterSpacing: '0.08em', marginBottom: 10 }}>
                      SELLER
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                      <Field label="Seller Name" value={data.sellerName} onChange={v => update('sellerName', v)} placeholder="Jane Seller" />
                      <Field label="Seller Phone" value={data.sellerPhone} onChange={v => update('sellerPhone', v)} placeholder="(555) 555-0100" halfWidth />
                      <Field label="Seller Email" value={data.sellerEmail} onChange={v => update('sellerEmail', v)} placeholder="jane@email.com" halfWidth />
                    </div>

                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, color: '#ffb347', letterSpacing: '0.08em', marginBottom: 10 }}>
                      {data.contractType === 'jv' ? 'YOU (PARTY A)' : 'BUYER'}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                      <Field label="Buyer Name" value={data.buyerName} onChange={v => update('buyerName', v)} placeholder="Your Name" />
                      <Field label="Buyer Entity" value={data.buyerEntity} onChange={v => update('buyerEntity', v)} placeholder="Your LLC (optional)" halfWidth />
                      <Field label="Buyer Phone" value={data.buyerPhone} onChange={v => update('buyerPhone', v)} placeholder="(555) 555-0200" halfWidth />
                      <Field label="Buyer Email" value={data.buyerEmail} onChange={v => update('buyerEmail', v)} placeholder="you@email.com" />
                    </div>

                    <label style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', background: data.andOrAssigns ? 'rgba(244,126,95,0.1)' : 'rgba(255,255,255,0.02)', border: `1px solid ${data.andOrAssigns ? '#ff7e5f' : '#3d4e65'}`, borderRadius: 8, cursor: 'pointer', marginBottom: 16 }}>
                      <input
                        type="checkbox"
                        checked={data.andOrAssigns}
                        onChange={e => update('andOrAssigns', e.target.checked)}
                        style={{ accentColor: '#ff7e5f', width: 16, height: 16, cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: data.andOrAssigns ? '#ff7e5f' : '#f5f0eb' }}>
                          Add "and/or assigns" to buyer name
                        </div>
                        <div style={{ fontSize: 11, color: '#9a918a', marginTop: 2 }}>
                          This is what makes the contract assignable. Keep it on unless you know why not.
                        </div>
                      </div>
                    </label>

                    {data.contractType !== 'assignment' && data.contractType !== 'jv' && (
                      <>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, color: '#ffb347', letterSpacing: '0.08em', marginBottom: 10 }}>
                          PURCHASE TERMS
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <Field label="Purchase Price ($)" value={data.purchasePrice} onChange={v => update('purchasePrice', v)} placeholder="120000" type="number" halfWidth />
                          <Field label="EMD Amount ($)" value={data.emdAmount} onChange={v => update('emdAmount', v)} placeholder="100" type="number" halfWidth />
                          <Field label="Inspection Period (days)" value={data.inspectionDays} onChange={v => update('inspectionDays', v)} placeholder="10" type="number" halfWidth />
                          <Field label="Closing Date" value={data.closingDate} onChange={v => update('closingDate', v)} type="date" halfWidth />
                          <Field label="Title / Escrow Company" value={data.titleCompany} onChange={v => update('titleCompany', v)} placeholder="ABC Title Co" />
                        </div>
                      </>
                    )}

                    {data.contractType === 'assignment' && (
                      <>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, color: '#ffb347', letterSpacing: '0.08em', marginBottom: 10 }}>
                          ASSIGNMENT TERMS
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <Field label="Purchase Price (Original) ($)" value={data.purchasePrice} onChange={v => update('purchasePrice', v)} placeholder="120000" type="number" halfWidth />
                          <Field label="Assignment Fee ($)" value={data.assignmentFee} onChange={v => update('assignmentFee', v)} placeholder="10000" type="number" halfWidth />
                          <Field label="EMD to Reimburse ($)" value={data.emdAmount} onChange={v => update('emdAmount', v)} placeholder="100" type="number" halfWidth />
                          <Field label="Closing Date" value={data.closingDate} onChange={v => update('closingDate', v)} type="date" halfWidth />
                          <Field label="End Buyer Name" value={data.endBuyerName} onChange={v => update('endBuyerName', v)} placeholder="End Buyer LLC" halfWidth />
                          <Field label="End Buyer Entity" value={data.endBuyerEntity} onChange={v => update('endBuyerEntity', v)} placeholder="LLC / Trust / Individual" halfWidth />
                        </div>
                      </>
                    )}

                    {data.contractType === 'jv' && (
                      <>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, color: '#ffb347', letterSpacing: '0.08em', marginBottom: 10 }}>
                          JV PARTNER (PARTY B)
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                          <Field label="Partner Name" value={data.jvPartnerName} onChange={v => update('jvPartnerName', v)} placeholder="Partner Name" halfWidth />
                          <Field label="Partner Entity" value={data.jvPartnerEntity} onChange={v => update('jvPartnerEntity', v)} placeholder="Partner LLC" halfWidth />
                          <Field label="Your Role" value={data.jvRoleYou} onChange={v => update('jvRoleYou', v)} placeholder="Locator & Contract Holder" />
                          <Field label="Partner's Role" value={data.jvRolePartner} onChange={v => update('jvRolePartner', v)} placeholder="Buyer-side Disposition" />
                          <Field label="Your Split (%)" value={data.jvSplitYou} onChange={v => update('jvSplitYou', v)} placeholder="50" type="number" halfWidth />
                          <Field label="Partner Split (%)" value={data.jvSplitPartner} onChange={v => update('jvSplitPartner', v)} placeholder="50" type="number" halfWidth />
                        </div>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, color: '#ffb347', letterSpacing: '0.08em', marginBottom: 10 }}>
                          DEAL
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <Field label="Contract Price ($)" value={data.purchasePrice} onChange={v => update('purchasePrice', v)} placeholder="120000" type="number" halfWidth />
                          <Field label="Effective Date" value={data.effectiveDate} onChange={v => update('effectiveDate', v)} type="date" halfWidth />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.04em', color: '#f5f0eb', marginBottom: 4 }}>
                      Ready to Use
                    </h3>
                    <p style={{ color: '#9a918a', fontSize: 13, marginBottom: 18 }}>
                      Download, print, copy, or save to your vault. The live document on the right is your final contract.
                    </p>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <button onClick={handleDownload} className="btn-download btn-pdf" style={{ justifyContent: 'center', padding: '12px 16px' }}>
                        <Download size={14} /> Download .txt
                      </button>
                      <button onClick={() => window.print()} className="btn-download btn-pdf" style={{ justifyContent: 'center', padding: '12px 16px' }}>
                        <Printer size={14} /> Print-Ready View
                      </button>
                      <button onClick={handleCopy} className="btn-ghost" style={{ justifyContent: 'center', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Copy size={14} /> Copy to Clipboard
                      </button>
                      <button onClick={handleSaveToVault} className="btn-ghost" style={{
                        justifyContent: 'center', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8,
                        borderColor: '#ffb347', color: '#ffb347',
                      }}>
                        <Save size={14} /> Save to My Vault
                      </button>
                    </div>
                    <StateLawAlert state={data.propertyState} />
                  </div>
                )}

                {/* Pro tip (rotates per step) */}
                <div style={{
                  marginTop: 18, background: 'rgba(92,184,133,0.08)', border: '1px solid rgba(92,184,133,0.25)',
                  borderLeft: '3px solid #5cb885', borderRadius: 8, padding: '10px 12px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Lightbulb size={12} color="#5cb885" />
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: '#5cb885', letterSpacing: '0.08em' }}>PRO TIP</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: '#d5cec7', lineHeight: 1.55 }}>
                    {PRO_TIPS[step]?.[tipIdx]}
                  </div>
                </div>

                {/* Step nav */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 18 }}>
                  <button
                    onClick={prevStep}
                    disabled={step === 1}
                    className="btn-ghost"
                    style={{ padding: '10px 16px', opacity: step === 1 ? 0.4 : 1, cursor: step === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <ChevronLeft size={14} /> Back
                  </button>
                  {step < 4 ? (
                    <button
                      onClick={nextStep}
                      className="btn-orange"
                      style={{ padding: '10px 22px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={handleSaveToVault}
                      className="btn-orange"
                      style={{ padding: '10px 22px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <Sparkles size={14} /> Save to Vault
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT - LIVE PREVIEW */}
            <div className="ce-preview-panel">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Eye size={14} color="#ff7e5f" />
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#ff7e5f', letterSpacing: '0.08em' }}>
                    LIVE CONTRACT PREVIEW
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={handleCopy} className="btn-ghost" style={{ padding: '5px 10px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Copy size={11} /> Copy
                  </button>
                  <button onClick={() => window.print()} className="btn-ghost" style={{ padding: '5px 10px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Printer size={11} /> Print
                  </button>
                </div>
              </div>
              <div className="ce-paper print-area">
                <pre style={{
                  fontFamily: "'Courier Prime', 'Courier New', monospace",
                  fontSize: 11.5, lineHeight: 1.65, color: '#1a1a1a',
                  whiteSpace: 'pre-wrap', wordWrap: 'break-word', margin: 0,
                }}>{body}</pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'vault' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.04em', color: '#f5f0eb', margin: 0 }}>
                My Vault
              </h3>
              <p style={{ color: '#9a918a', fontSize: 13, margin: '4px 0 0' }}>
                Every contract you save is stored locally on this device. {vault.length} saved.
              </p>
            </div>
            <button
              onClick={() => { setTab('generate'); setStep(1) }}
              className="btn-orange"
              style={{ padding: '10px 18px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Wand2 size={13} /> New Contract
            </button>
          </div>

          {vault.length === 0 ? (
            <div style={{
              background: '#1a2030', border: '1px dashed #3d4e65', borderRadius: 12,
              padding: '48px 24px', textAlign: 'center',
            }}>
              <Vault size={36} color="#3d4e65" style={{ margin: '0 auto 12px', display: 'block' }} />
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, color: '#9a918a', letterSpacing: '0.04em', marginBottom: 6 }}>
                Your vault is empty
              </div>
              <div style={{ fontSize: 13, color: '#666' }}>
                Generate a contract and click Save to see it here.
              </div>
            </div>
          ) : vaultView ? (
            <div style={{ background: '#1a2030', border: '1px solid #3d4e65', borderRadius: 12, padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: '0.04em', color: '#f5f0eb' }}>
                    {vaultView.title}
                  </div>
                  <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                    Saved {new Date(vaultView.createdAt).toLocaleString()} · State: {vaultView.state}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button onClick={() => { navigator.clipboard.writeText(vaultView.body); toast.success('Copied') }} className="btn-ghost" style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Copy size={12} /> Copy
                  </button>
                  <button onClick={() => download(`${vaultView.title.replace(/[^a-zA-Z0-9]+/g, '_')}.txt`, vaultView.body)} className="btn-download btn-pdf" style={{ padding: '6px 12px', fontSize: 12 }}>
                    <Download size={12} /> Download
                  </button>
                  <button onClick={() => window.print()} className="btn-download btn-pdf" style={{ padding: '6px 12px', fontSize: 12 }}>
                    <Printer size={12} /> Print
                  </button>
                  <button
                    onClick={() => { setData(vaultView.data); setTab('generate'); setStep(4); setVaultView(null); toast.info('Loaded into generator') }}
                    className="btn-ghost"
                    style={{ padding: '6px 12px', fontSize: 12, borderColor: '#ffb347', color: '#ffb347' }}
                  >
                    Edit in Generator
                  </button>
                  <button onClick={() => setVaultView(null)} className="btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }}>
                    Close
                  </button>
                </div>
              </div>
              <div className="ce-paper print-area">
                <pre style={{
                  fontFamily: "'Courier Prime', monospace", fontSize: 12, lineHeight: 1.65,
                  color: '#1a1a1a', whiteSpace: 'pre-wrap', wordWrap: 'break-word', margin: 0,
                }}>{vaultView.body}</pre>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {vault.map(c => {
                const colorMap: Record<ContractType, string> = { purchase: '#ff7e5f', assignment: '#ffb347', jv: '#5ba3d9' }
                const iconMap: Record<ContractType, typeof FileText> = { purchase: FileText, assignment: FileSignature, jv: Handshake }
                const Icon = iconMap[c.type]
                const color = colorMap[c.type]
                return (
                  <div key={c.id} style={{
                    background: '#1a2030', border: '1px solid #3d4e65', borderRadius: 10, padding: 14,
                    display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap',
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, background: `${color}22`,
                      border: `1px solid ${color}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <Icon size={18} />
                    </div>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <div style={{ fontSize: 14, color: '#f5f0eb', fontWeight: 600 }}>{c.title}</div>
                      <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                        {new Date(c.createdAt).toLocaleDateString()} · {c.state || '—'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => setVaultView(c)} className="btn-ghost" style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Eye size={12} /> View
                      </button>
                      <button
                        onClick={() => download(`${c.title.replace(/[^a-zA-Z0-9]+/g, '_')}.txt`, c.body)}
                        className="btn-ghost"
                        style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, borderColor: '#5cb885', color: '#5cb885' }}
                      >
                        <Download size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteFromVault(c.id)}
                        className="btn-ghost"
                        style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, borderColor: '#e05050', color: '#e05050' }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'laws' && (
        <div>
          <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.04em', color: '#f5f0eb', marginBottom: 6 }}>
            State Laws Cheat Sheet
          </h3>
          <p style={{ color: '#9a918a', fontSize: 13, marginBottom: 20 }}>
            Wholesaling rules for the 10 highest-volume wholesale states. Green = go. Yellow = caution. Red = consult an attorney first.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
            {STATE_LAWS.map(law => {
              const selected = lawDetailCode === law.code
              const colorMap = {
                green: '#5cb885', yellow: '#e8a44a', red: '#e05050',
              }
              const c = colorMap[law.status]
              return (
                <button
                  key={law.code}
                  onClick={() => setLawDetailCode(selected ? null : law.code)}
                  style={{
                    textAlign: 'left', padding: 16,
                    background: selected ? `${c}10` : '#1a2030',
                    border: selected ? `1px solid ${c}` : '1px solid #3d4e65',
                    borderLeft: `3px solid ${c}`,
                    borderRadius: 10, cursor: 'pointer', transition: 'all 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{
                        background: `${c}22`, color: c, border: `1px solid ${c}`,
                        borderRadius: 8, padding: '4px 10px', fontSize: 13, fontWeight: 700,
                        fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.05em',
                      }}>{law.code}</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 17, color: '#f5f0eb', letterSpacing: '0.04em' }}>
                        {law.name}
                      </span>
                    </div>
                  </div>
                  <StatusPill status={law.status} />
                  <div style={{ fontSize: 12.5, color: '#d5cec7', lineHeight: 1.5, marginTop: 10 }}>
                    {law.headline}
                  </div>
                </button>
              )
            })}
          </div>

          {lawDetailCode && (() => {
            const law = STATE_LAWS.find(l => l.code === lawDetailCode)!
            const colorMap = { green: '#5cb885', yellow: '#e8a44a', red: '#e05050' }
            const c = colorMap[law.status]
            return (
              <div className="animate-fade-in" style={{
                marginTop: 18, background: '#1a2030', border: '1px solid #3d4e65',
                borderLeft: `3px solid ${c}`, borderRadius: 10, padding: 18,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: '#f5f0eb', letterSpacing: '0.04em' }}>
                      {law.name} — {law.headline}
                    </div>
                    <div style={{ marginTop: 6 }}><StatusPill status={law.status} /></div>
                  </div>
                  <button onClick={() => setLawDetailCode(null)} className="btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }}>
                    Close
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#9a918a', letterSpacing: '0.08em', marginBottom: 4 }}>LICENSE REQUIRED</div>
                    <div style={{ fontSize: 13, color: '#d5cec7', lineHeight: 1.5 }}>{law.licenseRequired}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#9a918a', letterSpacing: '0.08em', marginBottom: 4 }}>ASSIGNMENT</div>
                    <div style={{ fontSize: 13, color: '#d5cec7', lineHeight: 1.5 }}>{law.assignmentAllowed}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#9a918a', letterSpacing: '0.08em', marginBottom: 4 }}>DISCLOSURES</div>
                    <div style={{ fontSize: 13, color: '#d5cec7', lineHeight: 1.5 }}>{law.disclosures}</div>
                  </div>
                </div>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#9a918a', letterSpacing: '0.08em', marginBottom: 8 }}>KEY RULES</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: '#d5cec7', fontSize: 13, lineHeight: 1.7 }}>
                  {law.keyRules.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
                <div style={{
                  marginTop: 14, background: `${c}12`, border: `1px solid ${c}55`,
                  borderLeft: `3px solid ${c}`, borderRadius: 8, padding: 12,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <AlertTriangle size={12} color={c} />
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: c, letterSpacing: '0.08em' }}>BOTTOM LINE</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#d5cec7', lineHeight: 1.6 }}>{law.alert}</div>
                </div>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
}
