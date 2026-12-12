// Queueless — Structured Family Health, Vault, Hospitals, Schemes & Bilingual Data

window.QUEUELESS_DATA = {
  additionalSchemes: [
    { category: "national", name: "Central Government Health Scheme (CGHS)", summary: "Outpatient care, hospital treatment, diagnostics and medicines through CGHS services.", criteria: ["Serving or retired central government employees and eligible dependants.", "Certain MPs, former MPs, freedom fighters and judges may also qualify."] },
    { category: "national", name: "Employees' State Insurance Scheme (ESIC)", summary: "Medical care and cash benefits for sickness, maternity and employment injury.", criteria: ["Employees in establishments covered by ESIC, generally with 10 or more workers (20 in some states).", "Monthly wage ceiling is generally ₹21,000, or ₹25,000 for persons with disabilities."] },
    { category: "national", name: "Ex-Servicemen Contributory Health Scheme (ECHS)", summary: "Treatment through ECHS polyclinics and empanelled hospitals.", criteria: ["Pensioned ex-servicemen of the armed forces and eligible dependants."] },
    { category: "national", name: "Railway Employees Liberalised Health Scheme (RELHS)", summary: "Medical care for retired railway staff through railway and empanelled hospitals.", criteria: ["Retired Indian Railways employees and eligible dependent family members."] },
    { category: "state", name: "Gopabandhu Jan Arogya Yojana (Odisha)", summary: "Cashless hospital care with family coverage up to ₹5 lakh and additional cover for women.", criteria: ["Odisha households covered by NFSA, SFSS or PM-JAY should check the current beneficiary list."] },
    { category: "state", name: "Swasthya Sathi (West Bengal)", summary: "Cashless hospital care up to ₹5 lakh per family per year.", criteria: ["West Bengal residents should check whether their household is enrolled and whether other government or employer coverage affects access."] },
    { category: "state", name: "Mahatma Jyotirao Phule Jan Arogya Yojana (Maharashtra)", summary: "Cashless treatment up to ₹5 lakh per family per year for covered care.", criteria: ["The expanded programme covers families across Maharashtra. Confirm documents and enrolment with the state scheme."] },
    { category: "state", name: "Chief Minister's Comprehensive Health Insurance Scheme (Tamil Nadu)", summary: "Cashless hospital care up to ₹5 lakh per family per year.", criteria: ["Tamil Nadu residents should check the current family income limit and beneficiary rules with the scheme."] },
    { category: "state", name: "Mukhyamantri Ayushman Arogya Yojana (Rajasthan)", summary: "Hospital coverage for registered families, subject to the current plan limit.", criteria: ["Rajasthan families must register and confirm their category.", "NFSA, SECC and small farmer categories may qualify for state-paid coverage. Other categories may pay a premium."] },
    { category: "plans", name: "Arogya Sanjeevani Policy", summary: "A standard health insurance product offered by general and health insurers.", criteria: ["Age, family cover and sum insured depend on the current policy wording and insurer.", "Check the policy document for entry age, limits and exclusions."] },
    { category: "plans", name: "Individual health insurance", summary: "Hospital cover for one insured person, with policy-specific benefits.", criteria: ["Entry age, medical checks and waiting periods vary by insurer and policy."] },
    { category: "plans", name: "Family floater health insurance", summary: "One shared sum insured for covered family members.", criteria: ["The insurer defines which adults and dependent children can join and their age limits."] },
    { category: "plans", name: "Senior citizen health insurance", summary: "Plans designed for older adults and age-related healthcare needs.", criteria: ["Entry age, medical checks, co-payments and waiting periods vary by plan."] },
    { category: "plans", name: "Critical illness insurance", summary: "A lump-sum benefit for a listed diagnosis when policy conditions are met.", criteria: ["Covered diagnoses, entry age and survival periods vary by insurer and policy."] },
    { category: "plans", name: "Top-up and super top-up insurance", summary: "Extra cover that starts after a deductible is met.", criteria: ["Check the deductible, covered people and claim rules for the selected policy."] },
    { category: "plans", name: "Group or corporate health insurance", summary: "Health cover provided through an employer or organisation.", criteria: ["The employer's group policy determines eligible employees, dependants and waiting periods."] }
  ],
  i18n: {
    en: {
      abdm_badge: "ABHA & UX4G Aligned",
      tagline: "Smart Hospital Check-In & Health Vault",
      nav_home: "Home",
      nav_book: "Book",
      nav_insurance: "Insurance",
      nav_vault: "Vault",
      nav_schemes: "Schemes",
      nav_family: "Family",
      nav_settings: "Settings",
      settings_title: "Settings",
      switch_profile: "Switch Family Profile",
      quick_actions: "What would you like to do?",
      upcoming_visit: "Upcoming visit",
      show_qr: "Show check-in QR",
      book_visit: "Book Hospital Visit",
      book_desc: "Find nearby hospitals & open slots",
      qr_checkin: "Reception Check-In QR",
      qr_desc: "Skip registration desk queues",
      vault_action: "Health vault",
      vault_desc: "Prescriptions, reports and more",
      schemes_action: "Government schemes",
      schemes_desc: "Check benefits and documents",
      symptom_matcher: "Symptom-to-Specialty Matcher",
      partner_hospitals: "Nearby Partner Hospitals",
      vault_title: "Health vault",
      schemes_title: "Health cover and schemes",
      phase2_title: "Hospital visit verification",
      family_title: "Family profiles",
      auth_hero_copy: "Sign in once for 24-hour family health & zero-queue hospital access.",
      login_title: "Login",
      login_subtitle: "Welcome back to your Queueless account!",
      label_mobile: "Mobile Number",
      label_mpin: "Enter MPIN",
      forgot_mpin: "Forgot MPIN?",
      btn_login: "Login",
      btn_login_otp: "📲 One-Time Login with Phone.email OTP",
      new_on_queueless: "New on Queueless?",
      register_here: "Register Here",
      back_login: "Back to Login",
      register_title: "Register on Queueless",
      register_subtitle: "Set your MPIN, then verify your mobile number with Phone.email.",
      label_first_name: "First Name",
      label_last_name: "Last Name",
      label_dob: "Date of Birth",
      label_create_mpin: "Create MPIN (4-6 digits)",
      btn_create_account: "Create Queueless Account"
    },
    hi: {
      abdm_badge: "ABHA और UX4G अनुरूप",
      tagline: "स्मार्ट अस्पताल चेक-इन और हेल्थ वॉल्ट",
      nav_home: "होम",
      nav_book: "बुकिंग",
      nav_insurance: "बीमा",
      nav_vault: "वॉल्ट",
      nav_schemes: "योजनाएँ",
      nav_family: "परिवार",
      nav_settings: "सेटिंग्स",
      settings_title: "सेटिंग्स और दिखावट",
      switch_profile: "परिवार प्रोफ़ाइल बदलें",
      quick_actions: "आप क्या करना चाहते हैं?",
      upcoming_visit: "आगामी अस्पताल विज़िट",
      show_qr: "चेक-इन QR दिखाएँ",
      book_visit: "अस्पताल अपॉइंटमेंट बुक करें",
      book_desc: "नज़दीकी अस्पताल और स्लॉट खोजें",
      qr_checkin: "रिसेप्शन चेक-इन QR",
      qr_desc: "रजिस्ट्रेशन कतार से बचें",
      vault_action: "एन्क्रिप्टेड हेल्थ वॉल्ट",
      vault_desc: "UDID, पर्चे, रिपोर्ट और बीमा",
      schemes_action: "सरकारी योजना मिलान",
      schemes_desc: "प्रोफ़ाइल से स्वतः जाँच",
      symptom_matcher: "लक्षण से विशेषज्ञ चुनें",
      partner_hospitals: "नज़दीकी पार्टनर अस्पताल",
      vault_title: "एन्क्रिप्टेड डिजिटल रिकॉर्ड वॉल्ट",
      schemes_title: "स्वास्थ्य कवर और योजनाएँ",
      phase2_title: "चरण 2: बीमा क्लेम सत्यापन",
      family_title: "परिवार स्वास्थ्य खाता और सहमति",
      auth_hero_copy: "24 घंटे के पारिवारिक स्वास्थ्य व बिना कतार अस्पताल सेवा के लिए एक बार लॉगिन करें।",
      login_title: "लॉगिन",
      login_subtitle: "आपके Queueless खाते में पुनः स्वागत है!",
      label_mobile: "मोबाइल नंबर",
      label_mpin: "MPIN दर्ज करें",
      forgot_mpin: "MPIN भूल गए?",
      btn_login: "लॉगिन करें",
      btn_login_otp: "📲 Phone.email OTP से एक-बार लॉगिन",
      new_on_queueless: "Queueless पर नए हैं?",
      register_here: "यहाँ पंजीकरण करें",
      back_login: "लॉगिन पर वापस जाएँ",
      register_title: "Queueless पर पंजीकरण करें",
      register_subtitle: "अपना MPIN बनाएँ, फिर Phone.email पर अपना मोबाइल नंबर सत्यापित करें।",
      label_first_name: "पहला नाम",
      label_last_name: "उपनाम",
      label_dob: "जन्म तिथि",
      label_create_mpin: "MPIN बनाएँ (4-6 अंक)",
      btn_create_account: "Queueless खाता बनाएँ"
    }
  },

  profiles: [
    {
      id: "p_self",
      name: "Aarav Sharma",
      initials: "AS",
      relation: "Self",
      age: 36,
      gender: "Male",
      abhaId: "14-7823-4910-5521",
      bloodGroup: "O+",
      incomeBracket: "Middle Income",
      isDependent: false,
      selfManaged: false, // Primary account holder
      allergies: ["Penicillin"],
      chronicConditions: [],
      consent: {
        qrReception: true,
        doctorVault: true,
        schemeMatching: true,
        insurerVerify: true
      }
    },
    {
      id: "p_spouse",
      name: "Meera Sharma",
      initials: "MS",
      relation: "Spouse (Adult)",
      age: 33,
      gender: "Female",
      abhaId: "14-6619-2034-8810",
      bloodGroup: "B+",
      incomeBracket: "Middle Income",
      isDependent: false,
      selfManaged: true, // Adult family member retains own consent control
      accessGrantedByOwner: false,
      allergies: ["None known"],
      chronicConditions: ["Mild Hypothyroidism"],
      consent: {
        qrReception: true,
        doctorVault: false,
        schemeMatching: true,
        insurerVerify: false
      }
    },
    {
      id: "p_child",
      name: "Rohan Sharma",
      initials: "RS",
      relation: "Son (Dependent)",
      age: 7,
      gender: "Male",
      abhaId: "14-9041-1182-3309",
      bloodGroup: "O+",
      incomeBracket: "Dependent",
      isDependent: true,
      guardianId: "p_self",
      selfManaged: false,
      allergies: ["Dust mites"],
      chronicConditions: [],
      consent: {
        qrReception: true,
        doctorVault: true,
        schemeMatching: true,
        insurerVerify: true
      }
    },
    {
      id: "p_father",
      name: "Ramesh Sharma",
      initials: "RM",
      relation: "Father (Elderly Dependent)",
      age: 72,
      gender: "Male",
      abhaId: "14-3102-8845-1904",
      bloodGroup: "A+",
      incomeBracket: "Senior / Pensioner",
      isDependent: true,
      guardianId: "p_self",
      selfManaged: false,
      allergies: ["Sulfa drugs"],
      chronicConditions: ["Type 2 Diabetes", "Knee Osteoarthritis"],
      consent: {
        qrReception: true,
        doctorVault: true,
        schemeMatching: true,
        insurerVerify: true
      }
    }
  ],

  vaultRecords: [
    {
      id: "rec_udid_1",
      profileId: "p_father",
      category: "disability",
      title: "Unique Disability ID (UDID) Certificate",
      issuer: "Dept. of Empowerment of Persons with Disabilities",
      date: "2024-03-15",
      encrypted: true,
      structured: {
        "UDID Number": "DL0710519540182934",
        "Disability Type": "Locomotor Disability",
        "Disability Percentage": "65%",
        "Validity / Expiry": "2027-01-10 (Expiring Soon)",
        "Issuing Hospital": "Safdarjung Hospital Medical Board"
      },
      expiryWarning: true
    },
    {
      id: "rec_rx_1",
      profileId: "p_father",
      category: "prescription",
      title: "Orthopedics & Diabetes Follow-up Rx",
      issuer: "Dr. K. Verma — AIIMS New Delhi",
      date: "2026-11-18",
      encrypted: true,
      structured: {
        "Doctor Reg (HPR)": "HPR-IN-88412",
        "Primary Diagnosis": "Bilateral Knee OA + T2DM",
        "Key Medication": "Metformin 500mg BD, Calcium+D3",
        "Follow-up Due": "2026-12-18"
      }
    },
    {
      id: "rec_lab_1",
      profileId: "p_father",
      category: "report",
      title: "HbA1c & Renal Function Panel",
      issuer: "NABL Accredited Lab — Delhi",
      date: "2026-11-28",
      encrypted: true,
      structured: {
        "HbA1c": "6.8% (Controlled)",
        "Fasting Glucose": "114 mg/dL",
        "Serum Creatinine": "1.0 mg/dL",
        "ABHA Sync": "Verified & Linked"
      }
    },
    {
      id: "rec_ins_1",
      profileId: "p_self",
      category: "insurance",
      title: "Family Floater Health Policy",
      issuer: "Star Health / NHCX Verified",
      date: "2026-04-01",
      encrypted: true,
      structured: {
        "Policy Number": "SH-FL-9048122",
        "Sum Insured": "₹10,00,000",
        "Covered Members": "Aarav, Meera, Rohan",
        "Valid Until": "2027-03-31"
      }
    },
    {
      id: "rec_rx_self",
      profileId: "p_self",
      category: "prescription",
      title: "Annual Preventive Health Check Summary",
      issuer: "Dr. N. Kulkarni — Max Smart Hospital",
      date: "2026-10-05",
      encrypted: true,
      structured: {
        "Blood Pressure": "118/78 mmHg",
        "Vitamin D": "28 ng/mL (Supplement Advised)",
        "BMI": "23.4 kg/m²",
        "Next Review": "2027-10-05"
      }
    },
    {
      id: "rec_uwin_child",
      profileId: "p_child",
      category: "report",
      title: "U-WIN Routine Immunization Record",
      issuer: "U-WIN / MoHFW Registry",
      date: "2026-08-12",
      encrypted: true,
      structured: {
        "U-WIN ID": "UWIN-DL-772190",
        "Last Vaccine": "DPT Booster-2 & OPV",
        "Next Due": "Tdap at 10 years",
        "Certificate Status": "QR Verified"
      }
    },
    {
      id: "rec_rx_spouse",
      profileId: "p_spouse",
      category: "report",
      title: "Thyroid Profile (TSH / T3 / T4)",
      issuer: "Dr. Lal PathLabs (ABDM Linked)",
      date: "2026-11-02",
      encrypted: true,
      structured: {
        "TSH": "3.4 mIU/L (Normal on Rx)",
        "Free T4": "1.2 ng/dL",
        "Privacy Mode": "Adult Self-Controlled"
      }
    }
  ],

  symptoms: [
    { id: "sym_knee", label: "Knee / Joint Pain", specialty: "Orthopedics" },
    { id: "sym_chest", label: "Chest Tightness / BP", specialty: "Cardiology" },
    { id: "sym_fever_child", label: "Child Fever / Cough", specialty: "Pediatrics" },
    { id: "sym_vision", label: "Blurred Vision", specialty: "Ophthalmology" },
    { id: "sym_sugar", label: "High Sugar / Fatigue", specialty: "Endocrinology" },
    { id: "sym_skin", label: "Skin Rash / Allergy", specialty: "Dermatology" }
  ],

  hospitals: [
    {
      id: "h_aiims",
      name: "AIIMS New Delhi (ORS Partner)",
      hfrId: "IN-DL-HFR-00102",
      city: "Ansari Nagar, New Delhi",
      distanceKm: 3.2,
      type: "Govt Tertiary",
      schemes: ["PM-JAY", "CGHS", "ABHA Fast-Track"],
      specialties: ["Orthopedics", "Cardiology", "Endocrinology", "Ophthalmology"],
      slots: ["09:30 AM", "11:00 AM", "02:30 PM"]
    },
    {
      id: "h_safdarjung",
      name: "VMMC & Safdarjung Hospital",
      hfrId: "IN-DL-HFR-00145",
      city: "Ring Road, New Delhi",
      distanceKm: 3.6,
      type: "Govt Tertiary",
      schemes: ["PM-JAY", "UDID Priority", "CGHS"],
      specialties: ["Orthopedics", "Pediatrics", "Dermatology", "Cardiology"],
      slots: ["10:15 AM", "12:00 PM", "03:15 PM"]
    },
    {
      id: "h_max",
      name: "Max Super Speciality Hospital",
      hfrId: "IN-DL-HFR-04821",
      city: "Saket, New Delhi",
      distanceKm: 5.4,
      type: "Private Partner",
      schemes: ["PM-JAY", "Cashless Insurance", "Phase-2 Claim Verify"],
      specialties: ["Cardiology", "Orthopedics", "Endocrinology", "Pediatrics"],
      slots: ["10:45 AM", "01:30 PM", "05:00 PM"]
    },
    {
      id: "h_chacha",
      name: "Chacha Nehru Bal Chikitsalaya",
      hfrId: "IN-DL-HFR-00918",
      city: "Geeta Colony, Delhi",
      distanceKm: 8.1,
      type: "Govt Pediatric",
      schemes: ["PM-JAY", "RBSK", "U-WIN"],
      specialties: ["Pediatrics", "Dermatology", "Ophthalmology"],
      slots: ["09:00 AM", "11:30 AM", "02:00 PM"]
    }
  ],

  appointments: [
    {
      id: "apt_101",
      ticketCode: "QL-OTK-9482-DL",
      profileId: "p_father",
      hospitalId: "h_safdarjung",
      hospitalName: "VMMC & Safdarjung Hospital",
      hfrId: "IN-DL-HFR-00145",
      specialty: "Orthopedics",
      dateLabel: "Today",
      slot: "10:15 AM",
      status: "Confirmed — Ready for QR Check-In",
      checkedIn: false,
      attachedRecords: ["rec_udid_1", "rec_rx_1"],
      insurerVerified: false,
      claimAmount: "₹2,400 (OPD + X-Ray)"
    },
    {
      id: "apt_102",
      ticketCode: "QL-OTK-7310-DL",
      profileId: "p_self",
      hospitalId: "h_max",
      hospitalName: "Max Super Speciality Hospital",
      hfrId: "IN-DL-HFR-04821",
      specialty: "Cardiology",
      dateLabel: "04 Dec 2026 (Completed)",
      slot: "10:45 AM",
      status: "Visit Completed",
      checkedIn: true,
      attachedRecords: ["rec_ins_1", "rec_rx_self"],
      insurerVerified: true,
      claimAmount: "₹4,850 (Cashless Diagnostic)"
    }
  ]
};
