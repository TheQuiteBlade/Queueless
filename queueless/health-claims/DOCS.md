# MediClaim — project documentation

Health insurance claim portal. A person gives their policy details, proves the
identity with a one-time code, adds the hospital bill, and follows the claim
from submission to payment. Ayushman Bharat PM-JAY is built in as a payer.

- Brand name: **MediClaim**
- Built: December 2026
- Runs: React 19 + Vite 8 + Tailwind 4, with a Cloudflare Worker (Hono) in front
- Cost: ₹0. No paid service, no account, no database, no SMS gateway
- Status: working demo with sample policy data

---

## 1. What was built

| Page | Route | What it does |
| --- | --- | --- |
| Home | `#/` | The five steps, the verification rules, the PM-JAY summary, key market figures |
| File a claim | `#/apply` | Five-step wizard: identity, one-time code, policy match, bill, review |
| Track a claim | `#/track/<claim id>` | Claim number + last four mobile digits show the stage, the details and the history |
| PM-JAY scheme | `#/scheme` | Cover, benefits, eligibility, application steps, packages, searchable hospital list |
| Insurers | `#/insurers` | All 31 health insurers with FY 2024-25 premium, claims and claim ratio |
| Insurer desk | `#/desk` | Every claim in this browser, with buttons to move it forward or reject it |

The site has a fixed top navigation, a footer, a light teal and white look, the
Inter font, and no dark mode.

---

## 2. How it was built, step by step

1. **Read the two supplied files.** The workbook gave 31 health insurers and
   their FY 2024-25 figures. The PM-JAY summary gave the scheme facts,
   eligibility groups, application steps and the helpline.
2. **Made a new project in `health-claims/`** so the other project in the parent
   folder was not touched.
3. **Chose the stack** used in the folder: React, TypeScript, Vite, Tailwind and
   a Cloudflare Worker with Hono.
4. **Put all reference data in one file**, `src/data/reference.ts`. Every screen
   reads from it. To change a row, you change one file.
5. **Wrote the rules as plain functions** in `src/lib/claims.ts`: identity match,
   one-time code, status timeline, formatters. Plain functions are easy to test
   and work in the browser and in the tests.
6. **Kept claims in `localStorage`** in `src/lib/store.ts`. This removes the need
   for a database, an account or a paid plan. Three sample claims are seeded on
   the first load so the tracking page and the desk look full.
7. **Added a real network call.** The Worker answers `POST /api/claims` with a
   dispatch receipt, so the submit button does a true request over HTTP.
8. **Built the screens**: `Home`, `Apply`, `Track`, `Scheme`, `Insurers`, `Desk`,
   with shared parts in `src/components/`.
9. **Checked it**: `tsc --noEmit`, 13 tests with `bun test`, a production build,
   and a full run in the browser (policy → code → bill → submit → track → desk).

### Commands

```sh
cd health-claims
bun install
bun run dev        # http://127.0.0.1:5173
bun run build      # dist/client (static assets) + dist/mediclaim_portal/index.js (Worker)
bun run typecheck  # tsc --noEmit
bun run test       # bun test tests
```

### File map

| Path | Role |
| --- | --- |
| `index.html` | Page shell, title, favicon, font link |
| `vite.config.ts` | React, Tailwind and Cloudflare plugins; dev server on 127.0.0.1:5173 |
| `wrangler.jsonc` | Worker name, entry `src/worker/index.ts`, static assets binding, SPA fallback |
| `scripts/postbuild.mjs` | Removes hidden files and source maps from `dist/` |
| `src/main.tsx` | Mounts the app |
| `src/App.tsx` | Reads the route and draws the page |
| `src/styles.css` | Tailwind import, colour tokens, font, dot grid |
| `src/lib/router.ts` | Hash router: `#/apply`, `#/track/CLM-2026-0004` |
| `src/lib/useRoute.ts` | React hook for the hash route |
| `src/lib/claims.ts` | Identity match, one-time code, status flow, money and date formats |
| `src/lib/store.ts` | Claim store in `localStorage`, sample seed, add, update, find |
| `src/data/reference.ts` | **All data**: insurers, policies, hospitals, packages, PM-JAY facts |
| `src/components/Layout.tsx` | `Container` and the `cx` class helper |
| `src/components/ui.tsx` | Button, Card, Field, Row, StatusBadge, Notice, SectionTitle, Eyebrow |
| `src/components/Nav.tsx` | Top navigation |
| `src/components/Footer.tsx` | Footer with the demo notice |
| `src/components/Stepper.tsx` | Five-stage claim progress bar |
| `src/views/Home.tsx` | Landing page |
| `src/views/Apply.tsx` | Five-step claim wizard |
| `src/views/Track.tsx` | Claim status page |
| `src/views/Scheme.tsx` | PM-JAY page and hospital search |
| `src/views/Insurers.tsx` | Insurer directory table |
| `src/views/Desk.tsx` | Insurer desk |
| `src/worker/index.ts` | API: health check, claim dispatch receipt, asset fallback |
| `tests/claims.test.ts` | 13 tests for the claim rules and the data totals |

### Dependencies

| Package | Why |
| --- | --- |
| `react`, `react-dom` 19 | The view layer |
| `vite` 8, `@vitejs/plugin-react` | Build and dev server |
| `tailwindcss` 4, `@tailwindcss/vite` | Styling, colour tokens |
| `@cloudflare/vite-plugin`, `wrangler` | Build and run the Worker beside the site |
| `hono` | Worker routing and the JSON body size limit |
| `lucide-react` | Icons |
| `typescript` 5.9 | Type check |
| `bun:test` | Tests (no extra install) |

---

## 3. How it works

### 3.1 The claim flow (five steps in `Apply.tsx`)

1. **Identity.** The user picks the insurer (or PM-JAY), and gives the policy
   number, holder name, date of birth and the 10-digit mobile number.
2. **One-time code.** `verifyIdentity` must pass first. Then `createOtp` makes a
   six-digit code. The code shows in a yellow "Demo inbox" box, because no free
   SMS gateway exists. Five-minute life, three tries, a new code cancels the old
   one.
3. **Policy match.** The matched member record is shown with the Aadhaar masked
   as `XXXX XXXX 4412`, sum insured, amount used, cover left, valid-to date and
   the number of members covered.
4. **Bill.** Hospital (PM-JAY listed hospitals only when the policy is PM-JAY),
   admission date, treatment category, optional PM-JAY package that fills the
   amount, claimed amount, and a checklist of documents held.
5. **Review.** A summary of everything, a demo notice, then submit.

On submit the page calls `POST /api/claims`. The Worker answers `202` with a
reference like `DSP-MXJ82829-728`. The claim is then saved in `localStorage` and
gets a number like `CLM-2026-0004`. If the network call fails, the claim is
still saved — the receipt is only a demo detail.

### 3.2 Identity match rule (`verifyIdentity`)

All four values must agree with one record, in this order:

| Check | Rule | On failure |
| --- | --- | --- |
| Insurer | A payer must be selected | "Select your insurance company." |
| Policy number | Same insurer, case-insensitive match | "No policy matches that number with the selected insurer." |
| Holder name | Lower case, spaces collapsed | "The name does not match the policy record." |
| Date of birth | Exact `YYYY-MM-DD` match | "The date of birth does not match the policy record." |
| Mobile | 10 digits, last four must match | "The mobile number does not match the number registered on the policy." |

### 3.3 One-time code rule (`createOtp`, `checkOtp`)

- Six digits, made with `Math.random()`.
- Life: 5 minutes (`300000 ms`).
- Three wrong tries allowed. On a wrong try the message shows the tries left.
- An expired code or a fourth try asks for a new code.

### 3.4 Status timeline

`submitted → verifying → insurer_review → approved → settled`, and `rejected`
as an end state from any open stage.

| Status | Label shown | Note written to the history |
| --- | --- | --- |
| `submitted` | Submitted | Claim received and queued for identity and document checks. |
| `verifying` | Verifying documents | Policy data matched. Documents from the hospital are being checked. |
| `insurer_review` | Insurer review | Sent to the insurer. A claims officer is reviewing the treatment and the bill. |
| `approved` | Approved | The insurer approved 90% of the claimed amount. |
| `settled` | Settled | Payment sent to the hospital account, with a settlement reference `UTR-…`. |
| `rejected` | Rejected | The claim was rejected. The reason is listed in the decision letter. |

Every change adds a history row with a time stamp. `nextStatus` moves one stage
at a time and returns `null` after `settled` or `rejected`. The progress bar
shows `rejected` as one stage of five, never as full progress.

### 3.5 Where the data lives

| Data | Where | Lives where |
| --- | --- | --- |
| Insurers, policies, hospitals, packages, PM-JAY facts | `src/data/reference.ts` | In the built code |
| Claims | Key `mediclaim.claims.v1` | `localStorage` in the browser |
| Sample claims | `seed()` in `src/lib/store.ts` | Written on the first load only |
| Dispatch receipt | `src/worker/index.ts` | Not stored at all |

A seeded claim count: 3 (settled, insurer review, verifying). The desk and the
tracking page get 3 sample buttons from these.

### 3.6 API

| Method | Path | Answer |
| --- | --- | --- |
| `GET` | `/api/health` | `{ "ok": true }` |
| `POST` | `/api/claims` | `202` with `reference`, `dispatchedAt`, `slaHours: 24`, `demo: true` |
| `POST` | `/api/claims` with no insurer or policy number | `400` "An insurer and a policy number are required." |
| `POST` | `/api/claims` with a bad amount | `400` "The claimed amount is not valid." |
| any | other `/api/*` | `404` "Not found." |
| any | everything else | The static site (single-page fallback) |

Body limit: 16 KB. Allowed amount: above 0 and up to ₹5,00,00,000.

### 3.7 The demo pieces a user will see

- Sample record buttons on the claim page: Star Health and PM-JAY.
- The one-time code on screen, marked "Demo inbox — no SMS is sent".
- Sample claim buttons on the tracking page: `CLM-2026-0001 · 2211`,
  `CLM-2026-0002 · 2233`, `CLM-2026-0003 · 4455`.
- A demo notice on the home page, the review step and the desk.

---

## 4. Every piece of data used

### 4.1 Insurers — 31 rows (real data)

Source: IRDAI Handbook on Indian Insurance Statistics 2024-25, Table 62,
"Health insurance" (not personal accident, not travel), FY 2024-25
(1 April 2024 – 31 March 2025). Amounts are **net earned premium** and
**claims incurred**, in ₹ lakh. Ratio = claims / premium, in percent.

The code stores ₹ lakh. The Insurers page divides by 100 and shows ₹ crore.

| # | Code | Insurer | Owner type | Premium ₹ lakh | Claims ₹ lakh | Ratio |
| --- | --- | --- | --- | ---: | ---: | ---: |
| 1 | NIC | National Insurance Co. Ltd. | Public | 691,737.6 | 662,472.3 | 95.77% |
| 2 | NIA | The New India Assurance Co. Ltd. | Public | 1,768,294.6 | 1,790,960.5 | 101.28% |
| 3 | OIC | The Oriental Insurance Co. Ltd. | Public | 774,022.7 | 803,182.0 | 103.77% |
| 4 | UII | United India Insurance Co. Ltd. | Public | 667,129.1 | 667,725.0 | 100.09% |
| 5 | ACKO | Acko General Insurance Ltd. | Private | 75,376.9 | 44,078.1 | 58.48% |
| 6 | BAJAJ | Bajaj Allianz General Insurance Co. Ltd. | Private | 384,294.6 | 345,884.4 | 90.01% |
| 7 | CHOLA | Cholamandalam MS General Insurance Co. Ltd. | Private | 75,046.2 | 65,014.3 | 86.63% |
| 8 | FUTGEN | Future Generali India Insurance Co. Ltd. | Private | 125,074.3 | 124,386.0 | 99.45% |
| 9 | DIGIT | Go Digit General Insurance Ltd. | Private | 144,635.0 | 130,257.0 | 90.06% |
| 10 | HDFC | HDFC ERGO General Insurance Co. Ltd. | Private | 356,232.8 | 310,066.5 | 87.04% |
| 11 | ICICI | ICICI Lombard General Insurance Co. Ltd. | Private | 632,204.0 | 540,747.5 | 85.53% |
| 12 | IFFCO | IFFCO Tokio General Insurance Co. Ltd. | Private | 76,205.9 | 65,013.0 | 85.31% |
| 13 | KOTAK | Kotak Mahindra General Insurance Co. Ltd. | Private | 54,534.4 | 30,079.1 | 55.16% |
| 14 | LIBERTY | Liberty General Insurance Ltd. | Private | 43,029.8 | 36,859.6 | 85.66% |
| 15 | MAGMA | Magma HDI General Insurance Co. Ltd. | Private | 81,597.2 | 70,361.6 | 86.23% |
| 16 | NAVI | Navi General Insurance Limited | Private | 6,138.1 | 6,510.5 | 106.07% |
| 17 | RAHEJA | Raheja QBE General Insurance Co. Ltd. | Private | 3,311.5 | 3,722.6 | 112.41% |
| 18 | RELIANCE | Reliance General Insurance Co. Ltd. | Private | 136,520.4 | 132,556.3 | 97.10% |
| 19 | ROYAL | Royal Sundaram General Insurance Co. Ltd. | Private | 63,333.0 | 61,558.0 | 97.20% |
| 20 | SBI | SBI General Insurance Co. Ltd. | Private | 273,979.5 | 258,090.5 | 94.20% |
| 21 | SHRIRAM | Shriram General Insurance Co. Ltd. | Private | 72.3 | 17.2 | 23.76% |
| 22 | TATA | Tata AIG General Insurance Co. Ltd. | Private | 228,499.7 | 184,291.1 | 80.65% |
| 23 | SOMPO | Universal Sompo General Insurance Co. Ltd. | Private | 62,723.3 | 60,468.4 | 96.41% |
| 24 | ZUNO | Zuno General Insurance Co. Ltd. | Private | 28,708.8 | 27,602.3 | 96.15% |
| 25 | ABHI | Aditya Birla Health Insurance Co. Ltd. | Stand-alone health | 302,973.2 | 230,158.3 | 75.97% |
| 26 | CARE | Care Health Insurance Ltd. | Stand-alone health | 588,505.7 | 383,100.4 | 65.10% |
| 27 | GALAXY | Galaxy Health Insurance Co. Ltd. | Stand-alone health | 710.2 | 59.2 | 8.33% |
| 28 | MANIPAL | ManipalCigna Health Insurance Co. Ltd. | Stand-alone health | 164,066.9 | 120,282.2 | 73.31% |
| 29 | NARAYANA | Narayana Health Insurance Ltd. | Stand-alone health | 113.8 | 65.0 | 57.06% |
| 30 | NIVA | Niva Bupa Health Insurance Co. Ltd. | Stand-alone health | 479,541.8 | 295,564.6 | 61.63% |
| 31 | STAR | Star Health & Allied Insurance Co. Ltd. | Stand-alone health | 1,465,934.3 | 1,033,956.3 | 70.53% |
| — | — | **Total, all listed insurers** | — | **9,754,547.5** | **8,485,089.9** | **86.99%** |

Market totals in the code: `marketTotal = { premiumLakh: 9754547.5,
claimsLakh: 8485089.9, icr: 86.99 }`. A test adds the 31 premium values and
checks that the sum equals the workbook total.

Notes on the source rows:
- The row counts: 4 public, 20 private, 7 stand-alone health insurers.
- "Zuno General Insurance Co. Ltd." is written "Zuno General Insurance Co.
  Ltd.$" in the source workbook; the stray `$` was removed.
- "Aditya Birla Health insurance Co. Ltd." was normalised to "Aditya Birla
  Health Insurance Co. Ltd.".
- Shriram, Galaxy and Narayana have small health books. That is why their
  premium figures are small next to the others.

**PM-JAY is not an insurer.** It is a government scheme and sits beside the 31
companies as a payer option, with the code `PMJAY`.

### 4.2 Sample policy records — 6 rows (invented)

These are **not real people**. They exist so the flow can be shown. All are
valid on the date of the build.

| Policy number | Insurer | Holder | Date of birth | Mobile | Aadhaar last 4 | Plan | Sum insured | Used | Valid to | Members | PM-JAY |
| --- | --- | --- | --- | --- | --- | --- | ---: | ---: | --- | ---: | --- |
| SH/2024/0088231 | STAR | Ananya Sharma | 1991-04-18 | 9820014477 | 4412 | Family Health Optima | ₹5,00,000 | ₹0 | 2027-03-31 | 3 | No |
| HDFC/HP/7731902 | HDFC | Rahul Verma | 1986-11-02 | 9873052211 | 9087 | Optima Secure | ₹10,00,000 | ₹1,45,000 | 2027-06-30 | 4 | No |
| ICICI/G/9982314 | ICICI | Meera Iyer | 1979-07-25 | 9900112233 | 3321 | Health Shield | ₹15,00,000 | ₹3,20,000 | 2027-01-15 | 2 | No |
| NIVA/2025/441209 | NIVA | Imran Qureshi | 1994-02-09 | 9811122334 | 7756 | ReAssure 2.0 | ₹7,50,000 | ₹0 | 2027-12-31 | 2 | No |
| PMJAY/MH/0955127 | PMJAY | Savitri Patil | 1968-09-12 | 9922334455 | 1240 | Ayushman Bharat PM-JAY | ₹5,00,000 | ₹0 | 2027-12-31 | 5 | Yes |
| NIA/2024/118842 | NIA | Arjun Nair | 1983-05-30 | 9845567788 | 5590 | Mediclaim Policy | ₹8,00,000 | ₹0 | 2027-08-31 | 3 | No |

The claim page shows two of these as one-click sample records: **Star Health
policy** and **PM-JAY beneficiary**.

### 4.3 Hospitals — 12 rows (invented)

Not the official PM-JAY list. 10 of them are marked PM-JAY empanelled, 2 are
private only.

| ID | Hospital | City | State | PM-JAY | Specialties | Beds |
| --- | --- | --- | --- | --- | --- | ---: |
| HSP-101 | Sunrise Multispeciality Hospital | Pune | Maharashtra | Yes | Cardiology, Orthopaedics | 320 |
| HSP-102 | Aarogya Care Hospital | Nagpur | Maharashtra | Yes | Oncology, General surgery | 210 |
| HSP-103 | Lakeview Medical Centre | Bengaluru | Karnataka | Yes | Cardiology, Neurology | 450 |
| HSP-104 | Sannidhi Heart Institute | Hyderabad | Telangana | Yes | Cardiology | 180 |
| HSP-105 | Green Valley Hospital | Jaipur | Rajasthan | Yes | Orthopaedics, General surgery | 260 |
| HSP-106 | Sanjeevani Trust Hospital | Lucknow | Uttar Pradesh | Yes | Obstetrics, Nephrology | 300 |
| HSP-107 | Meridian City Hospital | Mumbai | Maharashtra | No | Oncology, Cardiology | 520 |
| HSP-108 | Nova Health Hospital | New Delhi | Delhi | Yes | Neurology, Orthopaedics | 400 |
| HSP-109 | Coastal Care Hospital | Kochi | Kerala | Yes | General surgery, Nephrology | 220 |
| HSP-110 | Sahyadri Orthopaedic Centre | Nashik | Maharashtra | No | Orthopaedics | 140 |
| HSP-111 | Apex Children's Hospital | Chennai | Tamil Nadu | Yes | Paediatrics, General surgery | 190 |
| HSP-112 | Krishna Kidney Institute | Ahmedabad | Gujarat | Yes | Nephrology | 160 |

States covered: Maharashtra (4), Karnataka, Telangana, Rajasthan, Uttar Pradesh,
Delhi, Kerala, Tamil Nadu, Gujarat.

### 4.4 PM-JAY treatment packages — 8 rows (invented rates)

The real list is the Health Benefit Package list (1,900+ packages). These 8
rows are an illustrative sample with rounded rates. They must be checked
against the current HBP list before any rate is quoted.

| Code | Package | Category | Rate |
| --- | --- | --- | ---: |
| PKG-CARD-11 | Coronary angioplasty, single stent | Cardiology | ₹63,000 |
| PKG-ONC-04 | Chemotherapy cycle, day care | Oncology | ₹18,500 |
| PKG-ORT-07 | Total knee replacement | Orthopaedics | ₹1,05,000 |
| PKG-OBS-22 | Normal delivery | Obstetrics | ₹18,000 |
| PKG-NEP-03 | Haemodialysis, session pack | Nephrology | ₹12,000 |
| PKG-NEU-08 | Stroke management with thrombolysis | Neurology | ₹78,000 |
| PKG-OPH-01 | Cataract surgery, one eye | Ophthalmology | ₹14,000 |
| PKG-GEN-45 | Laparoscopic appendectomy | General surgery | ₹32,000 |

### 4.5 Treatment categories and documents (fixed lists)

Treatment categories: Cardiology, Oncology, Orthopaedics, Obstetrics,
Nephrology, Neurology, Ophthalmology, General surgery, Paediatrics, Other.

Documents checklist (6): Hospital discharge summary · Itemised hospital bill ·
Doctor prescription · Investigation reports · Government photo ID · Cancelled
cheque or bank proof.

### 4.6 PM-JAY facts (from the supplied summary)

| Fact | Value |
| --- | --- |
| Scheme name | Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY) |
| Run by | National Health Authority, Government of India |
| Cover | ₹5,00,000 per family, per year |
| Premium | None |
| Treatment packages | 1,900+ |
| Hospitals on the list | 37,000+ |
| Ayushman cards made | 50 crore |
| Payment | Cashless at the hospital |
| Pre-admission | Up to 3 days before admission |
| Post-discharge | Up to 15 days after discharge |
| Existing diseases | Covered from day one |
| Helpline | 14555 |
| Beneficiary portal | beneficiary.nha.gov.in |

**Benefits shown on the scheme page (6):**

1. ₹5 lakh a year for hospital care; the family shares it; no limit on family
   size or age.
2. Operations, specialist care, intensive care and day-care procedures.
3. Tests, medicines, implants and food during the stay.
4. Up to 3 days before admission and 15 days after discharge.
5. Diseases you already have are covered from day one.
6. No premium.

**Eligibility groups (3):**

1. **Poor and vulnerable families** — about 12 crore families, the bottom 40% of
   India, named in the SECC 2011 list. A rural family needs one listed item
   (kucha house, no adult male aged 16–59, SC/ST, landless manual labour). An
   urban family needs a listed occupation.
2. **ASHA and Anganwadi families** — about 37 lakh families of ASHA workers,
   Anganwadi workers and Anganwadi helpers.
3. **All citizens aged 70 and above** — any income level, through the Ayushman
   Vay Vandana Card; about 6 crore senior citizens in 4.5 crore families.

**Application steps (4):**

1. Check the name on beneficiary.nha.gov.in or in the Ayushman app.
2. Do Aadhaar e-KYC. It is free. Online, at a CSC, or at a hospital.
3. Download the Ayushman card. It costs nothing.
4. Go to a listed hospital and show the card or Aadhaar.

**Two notes shown with the steps:** there is no yearly sign-up, so the card can
be taken at any time; some states add families with their own money, so ask at
the hospital help desk.

### 4.7 Seeded claims — 3 rows (invented)

Written to `localStorage` on the first load only.

| Claim | Policy | Person | Mobile last 4 | Hospital | Admitted | Treatment | Amount | Status |
| --- | --- | --- | --- | --- | --- | --- | ---: | --- |
| CLM-2026-0001 | HDFC/HP/7731902 | Rahul Verma | 2211 | Meridian City Hospital, Mumbai | 12 days ago | Cardiology | ₹1,45,000 | Settled (UTR-4471902281) |
| CLM-2026-0002 | ICICI/G/9982314 | Meera Iyer | 2233 | Lakeview Medical Centre, Bengaluru | 6 days ago | Neurology | ₹86,000 | Insurer review |
| CLM-2026-0003 | PMJAY/MH/0955127 | Savitri Patil | 4455 | Sunrise Multispeciality Hospital, Pune | 2 days ago | Orthopaedics (PKG-ORT-07) | ₹1,05,000 | Verifying |

Claim numbers use the current year and the next free number, four digits:
`CLM-<year>-0001`. A new claim in 2026 became `CLM-2026-0004`.

### 4.8 Figures shown on the home page

| Stat | Value | Where it comes from |
| --- | --- | --- |
| Health insurers listed | 31 | Count of the insurer rows |
| Health premium, FY 2024-25 | ₹97,545 cr | `marketTotal.premiumLakh` ÷ 100 |
| Industry claim ratio | 86.99% | `marketTotal.icr` |
| PM-JAY hospitals | 37,000+ | PM-JAY summary |

### 4.9 Data that is real and data that is sample

| Real | Sample / invented |
| --- | --- |
| 31 insurer names, owner types, premium, claims, ratios | 6 policy records (names, numbers, mobiles, Aadhaar) |
| Market total ₹97,54,547.5 lakh premium, ₹84,85,089.9 lakh claims, 86.99% | 12 hospitals and their cities, specialties, beds |
| PM-JAY cover, packages count, hospital count, card count, eligibility, steps, helpline, portal | 8 package codes and rates |
|  | The 3 seeded claims |
|  | Aadhaar last-4 digits |

The policy and hospital rows were **made up** for the demo. They are not real
people or real empanelled hospitals. Replace them before any real use.

---

## 5. Testing and checks

`bun run test` runs 13 tests in `tests/claims.test.ts`:

**Identity match (6):** correct record accepted · name case and stray spaces
ignored · wrong date of birth rejected · wrong mobile rejected · policy number
of another insurer rejected · missing policy number rejected.

**One-time code (4):** the issued code accepted · a wrong code rejected · an
expired code rejected · a stop after three wrong tries.

**Status flow (2):** one stage at a time, `null` after settled and after
rejected · `rejected` never shows full progress.

**Reference data (1):** 31 insurers, and the premium sum equals the workbook
total.

Other checks done at build time: `tsc --noEmit` with no errors, a production
build that writes `dist/client` and `dist/mediclaim_portal/index.js`, and a full
browser run of the flow with no console errors.

---

## 6. Limits of this demo

- **The one-time code is on screen.** No free SMS gateway exists, so the code
  never leaves the browser. A real build must make the code on the server and
  send it by SMS.
- **Claims live in the browser.** They are lost when the browser data is
  cleared, and one browser cannot see another.
- **No insurer or government system is contacted.** `POST /api/claims` only
  returns a receipt with `demo: true`.
- **The desk has no sign-in.** Anyone who opens `#/desk` can move a claim.
- **The hospital list is not the official list.** It is 12 invented rows.
- **Rates are indicative.** PM-JAY package rates must come from the current
  Health Benefit Package list.

## 7. To make it live

1. Put the claims in a database. Cloudflare D1 has a free tier and runs beside
   the Worker in `wrangler.jsonc`.
2. Make the one-time code on the server and send it by SMS. Never trust a code
   that the browser chose.
3. Ask each insurer for API access. Send the claim to their endpoint and store
   their reference. India has no open public claims API today.
4. Add staff sign-in before the desk is public.
5. Replace the sample policies, hospitals and package rates with the real
   records.

---

## 8. References

| # | Source | Used for | Link |
| --- | --- | --- | --- |
| 1 | IRDAI Handbook on Indian Insurance Statistics 2024-25, **Table 62** (health insurance), FY 2024-25, ₹ lakh | All 31 insurer rows and the market total | https://irdai.gov.in/handbook-of-indian-insurance |
| 2 | Workbook `Health_Insurance_Companies_India.xlsx`, sheet "Health Premium FY2024-25", supplied for this project; downloaded 11 December 2026 | The same 31 rows, with the source note table | (project file) |
| 3 | PM-JAY scheme summary PDF, supplied for this project | Cover, benefits, eligibility, steps, helpline, portal | (project file) |
| 4 | National Health Authority — PM-JAY beneficiary portal | The "Check your name" button | https://beneficiary.nha.gov.in |
| 5 | PM-JAY helpline | Shown on the scheme page | 14555 |
| 6 | IRDAI Annual Report; IRDAI monthly business figures; company annual reports; NHA / PM-JAY dashboards | Named in the workbook as other free sources for health data | https://irdai.gov.in |

The workbook also lists, as its own sources for the same kind of data: the
IRDAI Handbook (Excel tables by insurer, free), the IRDAI Annual Report (one
PDF), IRDAI monthly business figures (Excel, monthly), company annual reports
and investor pages, and NHA / PM-JAY dashboards.

---

## 9. Quick demo script for a presentation

1. Open the home page. Point at the 31 insurers and ₹97,545 cr premium.
2. Go to **Insurers**. Search "Star", sort by claim ratio.
3. Go to **PM-JAY scheme**. Show the ₹5 lakh cover, then search hospitals for
   "Pune".
4. Go to **File a claim**. Click the **Star Health policy** sample button.
   Show that a wrong date of birth is refused, then fix it.
5. Read the code from the yellow "Demo inbox" box, type it, confirm.
6. Show the matched record: cover left, valid-to date, masked Aadhaar.
7. Pick Meridian City Hospital, treatment Cardiology, amount 86000, tick
   documents, review, submit.
8. Note the claim number and the dispatch reference. Click **Track this claim**.
9. Go to **Insurer desk**. Move the claim to Approving, then to Settled. Show
   the `UTR-` reference.
10. Open the claim again. Show the full history with time stamps.

Sample credentials: Star `SH/2024/0088231` / Ananya Sharma / 1991-04-18 /
9820014477 · PM-JAY `PMJAY/MH/0955127` / Savitri Patil / 1968-09-12 /
9922334455.
