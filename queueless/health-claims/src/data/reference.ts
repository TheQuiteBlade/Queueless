// Reference data for the demo.
// Insurers and their figures: IRDAI Handbook 2024-25, Table 62 (health
// insurance), FY 2024-25, amounts in Rs lakh. Source file supplied by the
// project owner. PM-JAY facts: NHA scheme summary supplied by the project owner.
// Policy records and hospitals are invented sample rows.

export type OwnerType = 'Public Sector Insurers' | 'Private Sector Insurers' | 'Stand-alone Health Insurers'

export type Insurer = {
  code: string
  name: string
  ownerType: OwnerType
  premiumLakh: number
  claimsLakh: number
  icr: number
}

export const insurers: Insurer[] = [
  { code: 'NIC', name: 'National Insurance Co. Ltd.', ownerType: 'Public Sector Insurers', premiumLakh: 691737.6, claimsLakh: 662472.3, icr: 95.77 },
  { code: 'NIA', name: 'The New India Assurance Co. Ltd.', ownerType: 'Public Sector Insurers', premiumLakh: 1768294.6, claimsLakh: 1790960.5, icr: 101.28 },
  { code: 'OIC', name: 'The Oriental Insurance Co. Ltd.', ownerType: 'Public Sector Insurers', premiumLakh: 774022.7, claimsLakh: 803182, icr: 103.77 },
  { code: 'UII', name: 'United India Insurance Co. Ltd.', ownerType: 'Public Sector Insurers', premiumLakh: 667129.1, claimsLakh: 667725, icr: 100.09 },
  { code: 'ACKO', name: 'Acko General Insurance Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 75376.9, claimsLakh: 44078.1, icr: 58.48 },
  { code: 'BAJAJ', name: 'Bajaj Allianz General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 384294.6, claimsLakh: 345884.4, icr: 90.01 },
  { code: 'CHOLA', name: 'Cholamandalam MS General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 75046.2, claimsLakh: 65014.3, icr: 86.63 },
  { code: 'FUTGEN', name: 'Future Generali India Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 125074.3, claimsLakh: 124386, icr: 99.45 },
  { code: 'DIGIT', name: 'Go Digit General Insurance Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 144635, claimsLakh: 130257, icr: 90.06 },
  { code: 'HDFC', name: 'HDFC ERGO General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 356232.8, claimsLakh: 310066.5, icr: 87.04 },
  { code: 'ICICI', name: 'ICICI Lombard General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 632204, claimsLakh: 540747.5, icr: 85.53 },
  { code: 'IFFCO', name: 'IFFCO Tokio General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 76205.9, claimsLakh: 65013, icr: 85.31 },
  { code: 'KOTAK', name: 'Kotak Mahindra General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 54534.4, claimsLakh: 30079.1, icr: 55.16 },
  { code: 'LIBERTY', name: 'Liberty General Insurance Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 43029.8, claimsLakh: 36859.6, icr: 85.66 },
  { code: 'MAGMA', name: 'Magma HDI General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 81597.2, claimsLakh: 70361.6, icr: 86.23 },
  { code: 'NAVI', name: 'Navi General Insurance Limited', ownerType: 'Private Sector Insurers', premiumLakh: 6138.1, claimsLakh: 6510.5, icr: 106.07 },
  { code: 'RAHEJA', name: 'Raheja QBE General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 3311.5, claimsLakh: 3722.6, icr: 112.41 },
  { code: 'RELIANCE', name: 'Reliance General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 136520.4, claimsLakh: 132556.3, icr: 97.1 },
  { code: 'ROYAL', name: 'Royal Sundaram General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 63333, claimsLakh: 61558, icr: 97.2 },
  { code: 'SBI', name: 'SBI General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 273979.5, claimsLakh: 258090.5, icr: 94.2 },
  { code: 'SHRIRAM', name: 'Shriram General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 72.3, claimsLakh: 17.2, icr: 23.76 },
  { code: 'TATA', name: 'Tata AIG General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 228499.7, claimsLakh: 184291.1, icr: 80.65 },
  { code: 'SOMPO', name: 'Universal Sompo General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 62723.3, claimsLakh: 60468.4, icr: 96.41 },
  { code: 'ZUNO', name: 'Zuno General Insurance Co. Ltd.', ownerType: 'Private Sector Insurers', premiumLakh: 28708.8, claimsLakh: 27602.3, icr: 96.15 },
  { code: 'ABHI', name: 'Aditya Birla Health Insurance Co. Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 302973.2, claimsLakh: 230158.3, icr: 75.97 },
  { code: 'CARE', name: 'Care Health Insurance Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 588505.7, claimsLakh: 383100.4, icr: 65.1 },
  { code: 'GALAXY', name: 'Galaxy Health Insurance Co Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 710.2, claimsLakh: 59.2, icr: 8.33 },
  { code: 'MANIPAL', name: 'ManipalCigna Health Insurance Co. Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 164066.9, claimsLakh: 120282.2, icr: 73.31 },
  { code: 'NARAYANA', name: 'Narayana Health Insurance Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 113.8, claimsLakh: 65, icr: 57.06 },
  { code: 'NIVA', name: 'Niva Bupa Health Insurance Co. Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 479541.8, claimsLakh: 295564.6, icr: 61.63 },
  { code: 'STAR', name: 'Star Health & Allied Insurance Co. Ltd.', ownerType: 'Stand-alone Health Insurers', premiumLakh: 1465934.3, claimsLakh: 1033956.3, icr: 70.53 },
]

export const marketTotal = {
  premiumLakh: 9754547.5,
  claimsLakh: 8485089.9,
  icr: 86.99,
}

export const ownerTypes: OwnerType[] = [
  'Public Sector Insurers',
  'Private Sector Insurers',
  'Stand-alone Health Insurers',
]

export const ownerShort: Record<OwnerType, string> = {
  'Public Sector Insurers': 'Public',
  'Private Sector Insurers': 'Private',
  'Stand-alone Health Insurers': 'Stand-alone health',
}

// The scheme is not a company. It sits beside the insurers as a payer option.
export const pmjayCode = 'PMJAY'

export type Policy = {
  policyNo: string
  insurerCode: string
  holderName: string
  dateOfBirth: string
  mobile: string
  aadhaarLast4: string
  plan: string
  sumInsured: number
  usedAmount: number
  validTo: string
  members: number
  pmjay: boolean
}

export const policies: Policy[] = [
  { policyNo: 'SH/2024/0088231', insurerCode: 'STAR', holderName: 'Ananya Sharma', dateOfBirth: '1991-04-18', mobile: '9820014477', aadhaarLast4: '4412', plan: 'Family Health Optima', sumInsured: 500000, usedAmount: 0, validTo: '2027-03-31', members: 3, pmjay: false },
  { policyNo: 'HDFC/HP/7731902', insurerCode: 'HDFC', holderName: 'Rahul Verma', dateOfBirth: '1986-11-02', mobile: '9873052211', aadhaarLast4: '9087', plan: 'Optima Secure', sumInsured: 1000000, usedAmount: 145000, validTo: '2027-06-30', members: 4, pmjay: false },
  { policyNo: 'ICICI/G/9982314', insurerCode: 'ICICI', holderName: 'Meera Iyer', dateOfBirth: '1979-07-25', mobile: '9900112233', aadhaarLast4: '3321', plan: 'Health Shield', sumInsured: 1500000, usedAmount: 320000, validTo: '2027-01-15', members: 2, pmjay: false },
  { policyNo: 'NIVA/2025/441209', insurerCode: 'NIVA', holderName: 'Imran Qureshi', dateOfBirth: '1994-02-09', mobile: '9811122334', aadhaarLast4: '7756', plan: 'ReAssure 2.0', sumInsured: 750000, usedAmount: 0, validTo: '2027-12-31', members: 2, pmjay: false },
  { policyNo: 'PMJAY/MH/0955127', insurerCode: 'PMJAY', holderName: 'Savitri Patil', dateOfBirth: '1968-09-12', mobile: '9922334455', aadhaarLast4: '1240', plan: 'Ayushman Bharat PM-JAY', sumInsured: 500000, usedAmount: 0, validTo: '2027-12-31', members: 5, pmjay: true },
  { policyNo: 'NIA/2024/118842', insurerCode: 'NIA', holderName: 'Arjun Nair', dateOfBirth: '1983-05-30', mobile: '9845567788', aadhaarLast4: '5590', plan: 'Mediclaim Policy', sumInsured: 800000, usedAmount: 0, validTo: '2027-08-31', members: 3, pmjay: false },
]

export function findInsurer(code: string): Insurer | undefined {
  return insurers.find((insurer) => insurer.code === code)
}

export function insurerName(code: string): string {
  if (code === pmjayCode) return 'Ayushman Bharat PM-JAY'
  return findInsurer(code)?.name ?? code
}

export type Hospital = {
  id: string
  name: string
  city: string
  state: string
  pmjay: boolean
  specialties: string[]
  beds: number
}

export const hospitals: Hospital[] = [
  { id: 'HSP-101', name: 'Sunrise Multispeciality Hospital', city: 'Pune', state: 'Maharashtra', pmjay: true, specialties: ['Cardiology', 'Orthopaedics'], beds: 320 },
  { id: 'HSP-102', name: 'Aarogya Care Hospital', city: 'Nagpur', state: 'Maharashtra', pmjay: true, specialties: ['Oncology', 'General surgery'], beds: 210 },
  { id: 'HSP-103', name: 'Lakeview Medical Centre', city: 'Bengaluru', state: 'Karnataka', pmjay: true, specialties: ['Cardiology', 'Neurology'], beds: 450 },
  { id: 'HSP-104', name: 'Sannidhi Heart Institute', city: 'Hyderabad', state: 'Telangana', pmjay: true, specialties: ['Cardiology'], beds: 180 },
  { id: 'HSP-105', name: 'Green Valley Hospital', city: 'Jaipur', state: 'Rajasthan', pmjay: true, specialties: ['Orthopaedics', 'General surgery'], beds: 260 },
  { id: 'HSP-106', name: 'Sanjeevani Trust Hospital', city: 'Lucknow', state: 'Uttar Pradesh', pmjay: true, specialties: ['Obstetrics', 'Nephrology'], beds: 300 },
  { id: 'HSP-107', name: 'Meridian City Hospital', city: 'Mumbai', state: 'Maharashtra', pmjay: false, specialties: ['Oncology', 'Cardiology'], beds: 520 },
  { id: 'HSP-108', name: 'Nova Health Hospital', city: 'New Delhi', state: 'Delhi', pmjay: true, specialties: ['Neurology', 'Orthopaedics'], beds: 400 },
  { id: 'HSP-109', name: 'Coastal Care Hospital', city: 'Kochi', state: 'Kerala', pmjay: true, specialties: ['General surgery', 'Nephrology'], beds: 220 },
  { id: 'HSP-110', name: 'Sahyadri Orthopaedic Centre', city: 'Nashik', state: 'Maharashtra', pmjay: false, specialties: ['Orthopaedics'], beds: 140 },
  { id: 'HSP-111', name: "Apex Children's Hospital", city: 'Chennai', state: 'Tamil Nadu', pmjay: true, specialties: ['Paediatrics', 'General surgery'], beds: 190 },
  { id: 'HSP-112', name: 'Krishna Kidney Institute', city: 'Ahmedabad', state: 'Gujarat', pmjay: true, specialties: ['Nephrology'], beds: 160 },
]

export function findHospital(id: string): Hospital | undefined {
  return hospitals.find((hospital) => hospital.id === id)
}

export type PmjayPackage = { code: string; name: string; category: string; rate: number }

// Indicative rates. Check the current HBP package list before you quote a rate.
export const pmjayPackages: PmjayPackage[] = [
  { code: 'PKG-CARD-11', name: 'Coronary angioplasty, single stent', category: 'Cardiology', rate: 63000 },
  { code: 'PKG-ONC-04', name: 'Chemotherapy cycle, day care', category: 'Oncology', rate: 18500 },
  { code: 'PKG-ORT-07', name: 'Total knee replacement', category: 'Orthopaedics', rate: 105000 },
  { code: 'PKG-OBS-22', name: 'Normal delivery', category: 'Obstetrics', rate: 18000 },
  { code: 'PKG-NEP-03', name: 'Haemodialysis, session pack', category: 'Nephrology', rate: 12000 },
  { code: 'PKG-NEU-08', name: 'Stroke management with thrombolysis', category: 'Neurology', rate: 78000 },
  { code: 'PKG-OPH-01', name: 'Cataract surgery, one eye', category: 'Ophthalmology', rate: 14000 },
  { code: 'PKG-GEN-45', name: 'Laparoscopic appendectomy', category: 'General surgery', rate: 32000 },
]

export const treatmentCategories = [
  'Cardiology',
  'Oncology',
  'Orthopaedics',
  'Obstetrics',
  'Nephrology',
  'Neurology',
  'Ophthalmology',
  'General surgery',
  'Paediatrics',
  'Other',
]

export const requiredDocuments = [
  'Hospital discharge summary',
  'Itemised hospital bill',
  'Doctor prescription',
  'Investigation reports',
  'Government photo ID',
  'Cancelled cheque or bank proof',
]

export const pmjay = {
  name: 'Ayushman Bharat PM-JAY',
  fullName: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana',
  authority: 'National Health Authority, Government of India',
  cover: 500000,
  facts: [
    { value: '₹5 lakh', label: 'Cover per family, per year' },
    { value: '1,900+', label: 'Treatment packages' },
    { value: '37,000+', label: 'Hospitals on the list' },
    { value: '50 crore', label: 'Ayushman cards made' },
  ],
  benefits: [
    '₹5 lakh a year for hospital care. The whole family shares this amount, with no limit on family size or age.',
    'Covers operations, specialist care, intensive care and day-care procedures.',
    'Covers tests, medicines, implants and food during the stay.',
    'Covers up to 3 days before admission and 15 days after discharge.',
    'Diseases you already have are covered from day one.',
    'You pay no premium.',
  ],
  eligibility: [
    {
      title: 'Poor and vulnerable families',
      body: 'About 12 crore families, the bottom 40% of India, named in the SECC 2011 list. A rural family needs one listed item, such as a kucha house, no adult male aged 16 to 59, SC or ST, or landless manual labour. An urban family needs an occupation in the listed categories.',
    },
    {
      title: 'ASHA and Anganwadi families',
      body: 'About 37 lakh families of ASHA workers, Anganwadi workers and Anganwadi helpers.',
    },
    {
      title: 'All citizens aged 70 and above',
      body: 'Any income level, through the Ayushman Vay Vandana Card. About 6 crore senior citizens in 4.5 crore families.',
    },
  ],
  steps: [
    'Check your name on beneficiary.nha.gov.in or in the Ayushman app.',
    'Do Aadhaar e-KYC. It is free. Do it online, at a CSC, or at a hospital.',
    'Download your Ayushman card. It costs nothing.',
    'Go to a listed hospital and show the card or your Aadhaar.',
  ],
  notes: [
    'There is no yearly sign-up. If your family is on the list, you can get the card at any time.',
    'Some states add more families with their own money. Ask at the hospital help desk if your name is not on the list.',
  ],
  helpline: '14555',
  portal: 'beneficiary.nha.gov.in',
}
