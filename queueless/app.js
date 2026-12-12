// Queueless — Interactive Mobile Web App Logic

(function () {
  const DATA = window.QUEUELESS_DATA;

  const PREFS_KEY = "queueless_ui_prefs_v1";
  const systemReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    lang: "en",
    fontScale: 1,
    highContrast: false,
    reduceMotion: systemReducedMotion,
    compactUi: false,
    wideLayout: false,
    theme: "slate",
    activeTab: "home",
    activeProfileId: "p_self",
    profileExpanded: false,
    vaultFilter: "all",
    selectedSymptomId: null,
    hospitalFilter: "all",
    hospitalQuery: "",
    qrSecondsRemaining: 900, // 15:00 tokenized QR countdown
    qrTimerInterval: null,
    authConfig: {
      phoneEmailClientId: "",
      phoneEmailConfigured: false
    },
    authUser: null,
    phonePurpose: "login"
  };

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
      if (!saved || typeof saved !== "object") return;
      if (saved.lang === "en" || saved.lang === "hi") state.lang = saved.lang;
      if (typeof saved.fontScale === "number") {
        state.fontScale = Math.min(1.25, Math.max(0.88, +saved.fontScale.toFixed(2)));
      }
      if (typeof saved.highContrast === "boolean") state.highContrast = saved.highContrast;
      if (typeof saved.reduceMotion === "boolean") state.reduceMotion = saved.reduceMotion;
      if (typeof saved.compactUi === "boolean") state.compactUi = saved.compactUi;
      if (typeof saved.wideLayout === "boolean") state.wideLayout = saved.wideLayout;
      if (["slate", "blue"].includes(saved.theme)) state.theme = saved.theme;
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          lang: state.lang,
          fontScale: state.fontScale,
          highContrast: state.highContrast,
          reduceMotion: state.reduceMotion,
          compactUi: state.compactUi,
          wideLayout: state.wideLayout,
          theme: state.theme
        })
      );
    } catch (_) {}
  }

  function applyAppearance() {
    document.documentElement.style.setProperty("--font-scale", state.fontScale);
    document.body.classList.toggle("high-contrast", state.highContrast);
    document.body.classList.toggle("reduce-motion", state.reduceMotion);
    document.body.classList.toggle("compact-ui", state.compactUi);
    if (state.theme === "slate") delete document.body.dataset.theme;
    else document.body.dataset.theme = state.theme;

    const shell = document.getElementById("phone-shell");
    const frameBtn = document.getElementById("toggle-frame-btn");
    if (shell) shell.classList.toggle("expanded", state.wideLayout);
    if (frameBtn) {
      frameBtn.textContent = state.wideLayout ? "Phone Frame View" : "Expand to Full Width";
    }
  }

  // DOM Elements
  const mainEl = document.getElementById("main-content");
  const modalOverlay = document.getElementById("modal-overlay");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const switcherModal = document.getElementById("profile-switcher-modal");
  const switcherBody = document.getElementById("switcher-body");
  const profilePillBtn = document.getElementById("active-profile-btn");
  const profileDrawer = document.getElementById("profile-drawer");
  const profileDrawerInner = document.getElementById("profile-drawer-inner");
  const toastEl = document.getElementById("toast");

  function t(key) {
    return (DATA.i18n[state.lang] && DATA.i18n[state.lang][key]) || DATA.i18n.en[key] || key;
  }

  function getActiveProfile() {
    return DATA.profiles.find((p) => p.id === state.activeProfileId) || DATA.profiles[0];
  }

  function getProfileById(id) {
    return DATA.profiles.find((p) => p.id === id);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  function openModal(title, htmlContent) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalOverlay.classList.add("open");
    state.lastFocus = document.activeElement;
    setTimeout(() => document.getElementById("modal-close-btn").focus({ preventScroll: true }), 60);
  }

  function closeModal() {
    modalOverlay.classList.remove("open");
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus({ preventScroll: true });
    if (state.qrTimerInterval) {
      clearInterval(state.qrTimerInterval);
      state.qrTimerInterval = null;
    }
  }

  // Deterministic SVG QR Matrix Generator (renders crisp scannable-style QR SVG)
  function generateQrSvg(seedText, size = 168) {
    const cells = 21;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r, c) =>
      (r < 7 && c < 7) ||
      (r < 7 && c >= cells - 7) ||
      (r >= cells - 7 && c < 7);

    const finderCell = (r, c) => {
      const lr = r < 7 ? r : r - (cells - 7);
      const lc = c < 7 ? c : c - (cells - 7);
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    const rects = [];
    const cellSize = size / cells;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        let filled = false;
        if (isFinder(r, c)) {
          filled = finderCell(r, c);
        } else {
          hash ^= (r * 31 + c * 17 + 7);
          hash = Math.imul(hash, 16777619);
          filled = ((hash >>> 0) % 10) < 5;
        }
        if (filled) {
          rects.push(
            `<rect x="${(c * cellSize).toFixed(2)}" y="${(r * cellSize).toFixed(2)}" width="${cellSize.toFixed(2)}" height="${cellSize.toFixed(2)}" fill="#364b48"/>`
          );
        }
      }
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="One-time tokenized check-in QR code" style="background:#fff;padding:6px;border-radius:10px;border:1px solid #e4e1da">${rects.join("")}</svg>`;
  }

  // Evaluate Automated Government Scheme Matches dynamically from Profile + Structured Vault Data
  function evaluateSchemesForProfile(profile) {
    const profileRecords = DATA.vaultRecords.filter((r) => r.profileId === profile.id);
    const udidRec = profileRecords.find((r) => r.category === "disability");
    const disabilityPct = udidRec ? parseInt(udidRec.structured["Disability Percentage"], 10) : 0;

    const results = [];

    // 1. Ayushman Vay Vandana (70+ Senior Citizens)
    if (profile.age >= 70) {
      results.push({
        id: "sch_vay_vandana",
        name: "Ayushman Vay Vandana (70+ Senior Cover)",
        benefit: "₹5,00,000 / year free hospitalization regardless of income",
        status: "Eligible",
        badgeClass: "badge-green",
        reason: `Auto-matched: ${profile.name} is ${profile.age} years old (≥ 70 yrs rule).`,
        docs: [
          { label: "Aadhaar / ABHA ID", inVault: true },
          { label: "Age Proof (70+ Years)", inVault: true }
        ]
      });
    }

    // 2. UDID & Disability Benefits (ADIP / Pension / Concessions)
    if (udidRec && disabilityPct >= 40) {
      results.push({
        id: "sch_udid",
        name: "UDID Disability Pension & ADIP Assistive Aid",
        benefit: "Monthly state pension + subsidized mobility/assistive devices & hospital priority",
        status: udidRec.expiryWarning ? "Eligible — Renew UDID Soon" : "Eligible",
        badgeClass: udidRec.expiryWarning ? "badge-amber" : "badge-green",
        reason: `Auto-matched from structured Vault UDID: ${udidRec.structured["Disability Percentage"]} ${udidRec.structured["Disability Type"]} (≥ 40% threshold).`,
        docs: [
          { label: `UDID Card (${udidRec.structured["UDID Number"]})`, inVault: true },
          { label: "Income / Bank Passbook Link", inVault: false }
        ]
      });
    }

    // 3. U-WIN & RBSK Child Health
    if (profile.age < 18) {
      results.push({
        id: "sch_rbsk",
        name: "RBSK Child Screening & U-WIN Immunization",
        benefit: "Free routine vaccines & 30-condition early childhood screening at govt hospitals",
        status: "Eligible",
        badgeClass: "badge-green",
        reason: `Auto-matched: Dependent minor (${profile.age} yrs) with U-WIN record in Vault.`,
        docs: [
          { label: "U-WIN Immunization Record", inVault: profileRecords.some((r) => r.title.includes("U-WIN")) },
          { label: "Guardian ABHA ID", inVault: true }
        ]
      });
    }

    // 4. Ayushman Bharat PM-JAY
    const pmjayEligible = profile.age >= 70 || profile.incomeBracket === "Senior / Pensioner";
    results.push({
      id: "sch_pmjay",
      name: "Ayushman Bharat PM-JAY",
      benefit: "Up to ₹5,00,000 cashless secondary & tertiary care per family/year",
      status: pmjayEligible ? "Likely Eligible (Verify e-KYC)" : "Check SECC / State Ration List",
      badgeClass: pmjayEligible ? "badge-green" : "badge-blue",
      reason: pmjayEligible
        ? "Senior citizen / pensioner status qualifies for priority PM-JAY e-KYC check."
        : "Evaluated against household income bracket; verify via Ration Card / NHA Beneficiary ID.",
      docs: [
        { label: "ABHA ID (" + profile.abhaId + ")", inVault: true },
        { label: "Ration Card / SECC Family ID", inVault: false }
      ]
    });

    return results;
  }

  function updateHeaderProfile() {
    const p = getActiveProfile();
    document.getElementById("header-avatar").textContent = p.initials;
    document.getElementById("header-profile-name").textContent = p.name;
    document.getElementById("header-profile-rel").textContent = p.relation;
  }

  function applyStaticTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-header-lang]").forEach((btn) => {
      const isCurrent = btn.dataset.headerLang === state.lang;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-pressed", String(isCurrent));
    });
  }

  // ---------------- VIEW RENDERERS ----------------

  function renderHome() {
    const p = getActiveProfile();
    const upcoming =
      DATA.appointments.find((a) => a.profileId === p.id && !a.checkedIn) ||
      DATA.appointments.find((a) => !a.checkedIn) ||
      DATA.appointments[0];

    const schemes = evaluateSchemesForProfile(p);
    const topAlert = schemes.find((s) => s.status.includes("Eligible"));
    const udidWarning = DATA.vaultRecords.find((r) => r.profileId === p.id && r.expiryWarning);

    const today = new Date().toLocaleDateString(state.lang === "hi" ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" });
    return `
      <div class="greeting">
        <p class="eyebrow">${today}</p>
        <h1 class="page-title">${state.lang === "hi" ? `नमस्ते, ${p.name}` : `Namaste, ${p.name}`}</h1>
      </div>
      <!-- Upcoming Appointment Hero -->
      <section class="hero-card" aria-label="Upcoming Hospital Appointment">
        <div class="hero-eyebrow">
          <span>●</span>
          <span>${t("upcoming_visit")} • ${getProfileById(upcoming.profileId).name}</span>
        </div>
        <h2 class="hero-title">${upcoming.hospitalName}</h2>
        <p class="hero-meta">${upcoming.specialty} • ${upcoming.dateLabel} at <strong>${upcoming.slot}</strong></p>
        <div class="hero-actions">
          <button type="button" class="btn btn-white btn-sm" data-open-qr="${upcoming.id}">
            <span>▣</span> ${t("show_qr")}
          </button>
          <button type="button" class="btn btn-ghost-white btn-sm" data-goto="book">
            + Book Another
          </button>
        </div>
      </section>

      ${
        udidWarning
          ? `<div class="alert-banner alert-amber" role="alert">
              <span style="font-size:18px">⚠️</span>
              <div style="flex:1">
                <strong style="font-size:0.84rem">UDID Expiry Alert (${p.name})</strong>
                <div class="muted" style="color:#78350f;margin-top:2px">
                  UDID <code>${udidWarning.structured["UDID Number"]}</code> (${udidWarning.structured["Disability Percentage"]}) expires on <strong>${udidWarning.structured["Validity / Expiry"]}</strong>.
                </div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-goto="vault">View</button>
            </div>`
          : ""
      }

      ${
        topAlert
          ? `<div class="alert-banner alert-green">
              <span style="font-size:18px">🛡️</span>
              <div style="flex:1">
                <strong style="font-size:0.84rem">Scheme Match for ${p.name}: ${topAlert.name}</strong>
                <div class="muted" style="color:#065f46;margin-top:2px">${topAlert.benefit}</div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-goto="schemes">Check</button>
            </div>`
          : ""
      }

      <!-- Intent-Based 2x2 Quick Actions (replaces fragmented gov portals) -->
      <section>
        <div class="section-header">
          <h2 class="section-title">${t("quick_actions")}</h2>
        </div>
        <div class="intent-grid">
          <button type="button" class="intent-card" data-goto="book">
            <div class="intent-icon" style="background:linear-gradient(135deg,#dbeafe,#bfdbfe);color:#1d4ed8;border:1px solid rgba(37,99,235,.16)">🏥</div>
            <div class="intent-title">${t("book_visit")}</div>
            <div class="intent-desc">${t("book_desc")}</div>
          </button>
          <button type="button" class="intent-card" data-open-qr="${upcoming.id}">
            <div class="intent-icon" style="background:linear-gradient(135deg,#dcfce7,#bbf7d0);color:#15803d;border:1px solid rgba(21,128,61,.16)">📲</div>
            <div class="intent-title">${t("qr_checkin")}</div>
            <div class="intent-desc">${t("qr_desc")}</div>
          </button>
          <button type="button" class="intent-card" data-goto="vault">
            <div class="intent-icon" style="background:linear-gradient(135deg,#f3e8ff,#e9d5ff);color:#6b21a8;border:1px solid rgba(107,33,168,.16)">🔐</div>
            <div class="intent-title">${t("vault_action")}</div>
            <div class="intent-desc">${t("vault_desc")}</div>
          </button>
          <button type="button" class="intent-card" data-goto="schemes">
            <div class="intent-icon" style="background:linear-gradient(135deg,#fef3c7,#fde68a);color:#b45309;border:1px solid rgba(180,83,9,.18)">✨</div>
            <div class="intent-title">${t("schemes_action")}</div>
            <div class="intent-desc">${t("schemes_desc")}</div>
          </button>
        </div>
      </section>
    `;
  }

  function renderBook() {
    const filteredHospitals = DATA.hospitals.filter((h) => {
      const q = state.hospitalQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.specialties.some((sp) => sp.toLowerCase().includes(q));
      const matchesChip =
        state.hospitalFilter === "all" ||
        (state.hospitalFilter === "nearby" && h.distanceKm <= 5) ||
        (state.hospitalFilter === "pmjay" && h.schemes.includes("PM-JAY")) ||
        (state.hospitalFilter === "govt" && h.type.includes("Govt"));
      return matchesQuery && matchesChip;
    });

    return `
      <div class="search-box">
        <span aria-hidden="true">🔍</span>
        <input id="hospital-search-input" type="search" placeholder="Search hospital, area, or specialty..." value="${state.hospitalQuery}" aria-label="Search partner hospitals" />
        <button type="button" id="near-me-btn" class="btn btn-outline btn-sm" style="min-height:34px">📍 Near Me</button>
      </div>

      <!-- Quick Filters -->
      <div class="chip-row" aria-label="Hospital filters">
        <button type="button" class="chip ${state.hospitalFilter === "all" ? "active" : ""}" data-hfilter="all">All Partners</button>
        <button type="button" class="chip ${state.hospitalFilter === "nearby" ? "active" : ""}" data-hfilter="nearby">Within 5 km</button>
        <button type="button" class="chip ${state.hospitalFilter === "pmjay" ? "active" : ""}" data-hfilter="pmjay">PM-JAY Empanelled</button>
        <button type="button" class="chip ${state.hospitalFilter === "govt" ? "active" : ""}" data-hfilter="govt">Govt Hospitals</button>
      </div>

      <!-- Hospital Cards -->
      <section style="display:flex;flex-direction:column;gap:10px">
        <div class="section-header">
          <h2 class="section-title">${t("partner_hospitals")} (${filteredHospitals.length})</h2>
        </div>
        ${
          filteredHospitals.length === 0
            ? `<div class="card"><p class="muted" style="margin:0">No partner hospitals match this filter. Try clearing your search query.</p></div>`
            : filteredHospitals
                .map(
                  (h) => `
              <article class="card">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                  <div>
                    <div style="font-weight:700;font-size:0.94rem">${h.name}</div>
                    <div class="muted">${h.city} • <strong>${h.distanceKm} km</strong></div>
                  </div>
                  <span class="badge badge-green">HFR Verified</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
                  <span class="badge badge-blue">${h.type}</span>
                  ${h.schemes.map((sc) => `<span class="badge badge-amber">${sc}</span>`).join("")}
                </div>
                <div class="muted" style="margin-top:8px">
                  Specialties: ${h.specialties.join(", ")}
                </div>
                <div class="slot-grid">
                  ${h.slots
                    .map(
                      (slot) =>
                        `<button type="button" class="slot-btn" data-book-hospital="${h.id}" data-book-slot="${slot}">${slot}</button>`
                    )
                    .join("")}
                </div>
              </article>`
                )
                .join("")
        }
      </section>
    `;
  }

  function renderVault() {
    const p = getActiveProfile();
    const isLockedAdult = p.selfManaged && !p.accessGrantedByOwner;
    const allRecs = DATA.vaultRecords.filter((r) => r.profileId === p.id);
    const filtered = allRecs.filter(
      (r) => state.vaultFilter === "all" || r.category === state.vaultFilter
    );

    return `
      <section class="card" style="background:var(--brand-primary-dark);color:#fff;border:none">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <div style="font-size:0.75rem;opacity:0.85;font-weight:600">AES-256 ENCRYPTED • STRUCTURED DATA</div>
            <h1 style="margin:2px 0 0;font-size:1.05rem">${t("vault_title")}</h1>
          </div>
          <button type="button" id="add-record-btn" class="btn btn-white btn-sm">+ Add Record</button>
        </div>
        <div style="margin-top:10px;font-size:0.78rem;opacity:0.9">
          Viewing records for <strong>${p.name}</strong> (ABHA: ${p.abhaId})
        </div>
      </section>

      ${
        isLockedAdult
          ? `<div class="card" style="text-align:center;padding:22px 16px">
              <div style="font-size:28px;margin-bottom:6px">🔒</div>
              <h2 style="margin:0 0 6px;font-size:1rem">Adult Profile Consent Protected</h2>
              <p class="muted" style="margin:0 0 14px">
                <strong>${p.name}</strong> manages their own health record sharing. Request temporary consent to view encrypted reports.
              </p>
              <button type="button" id="request-adult-access-btn" class="btn btn-primary btn-sm">
                Simulate Approval from ${p.name.split(" ")[0]}
              </button>
            </div>`
          : `
      <div class="chip-row" aria-label="Record categories">
        <button type="button" class="chip ${state.vaultFilter === "all" ? "active" : ""}" data-vfilter="all">All (${allRecs.length})</button>
        <button type="button" class="chip ${state.vaultFilter === "disability" ? "active" : ""}" data-vfilter="disability">UDID / Disability</button>
        <button type="button" class="chip ${state.vaultFilter === "prescription" ? "active" : ""}" data-vfilter="prescription">Prescriptions</button>
        <button type="button" class="chip ${state.vaultFilter === "report" ? "active" : ""}" data-vfilter="report">Reports</button>
        <button type="button" class="chip ${state.vaultFilter === "insurance" ? "active" : ""}" data-vfilter="insurance">Insurance</button>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px">
        ${
          filtered.length === 0
            ? `<div class="card"><p class="muted" style="margin:0">No records in this category for ${p.name}.</p></div>`
            : filtered
                .map((rec) => {
                  const entries = Object.entries(rec.structured);
                  return `
                  <article class="card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                      <div>
                        <div style="font-weight:700;font-size:0.92rem">${rec.title}</div>
                        <div class="muted">${rec.issuer} • ${rec.date}</div>
                      </div>
                      <span class="badge ${rec.expiryWarning ? "badge-amber" : "badge-green"}">
                        ${rec.expiryWarning ? "Expiring" : "🔒 Encrypted"}
                      </span>
                    </div>
                    <div class="kv-grid">
                      ${entries
                        .map(
                          ([k, v]) => `
                        <div class="kv-item">
                          <span class="kv-label">${k}</span>
                          <span class="kv-val">${v}</span>
                        </div>`
                        )
                        .join("")}
                    </div>
                  </article>`;
                })
                .join("")
        }
      </div>`
      }
    `;
  }

  function renderSchemes() {
    const p = getActiveProfile();
    const matches = evaluateSchemesForProfile(p);

    return `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <h1 class="section-title">${t("schemes_title")}</h1>
            <p class="muted" style="margin:2px 0 0">Evaluated live for <strong>${p.name}</strong> using age &amp; structured Vault attributes</p>
          </div>
          <span class="badge badge-green">Auto-Checked</span>
        </div>
      </section>

      <div style="display:flex;flex-direction:column;gap:10px">
        ${matches
          .map(
            (s) => `
          <article class="card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
              <div style="font-weight:700;font-size:0.94rem">${s.name}</div>
              <span class="badge ${s.badgeClass}">${s.status}</span>
            </div>
            <p style="margin:6px 0;font-size:0.84rem">${s.benefit}</p>
            <div class="alert-banner alert-blue" style="padding:8px 10px;margin:8px 0">
              <span style="font-size:14px">ℹ️</span>
              <div style="font-size:0.78rem">${s.reason}</div>
            </div>
            <div style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);margin-bottom:4px">REQUIRED DOCUMENTS CHECKLIST</div>
            <div style="display:flex;flex-direction:column;gap:4px">
              ${s.docs
                .map(
                  (d) => `
                <div style="display:flex;justify-content:space-between;font-size:0.8rem">
                  <span>${d.inVault ? "✅" : "⬜"} ${d.label}</span>
                  <span class="${d.inVault ? "badge badge-green" : "badge badge-amber"}">
                    ${d.inVault ? "In Vault" : "Upload Needed"}
                  </span>
                </div>`
                )
                .join("")}
            </div>
          </article>`
          )
          .join("")}
      </div>

      <!-- Phase 2: Insurance Claim Verification -->
      <section class="card" style="background:var(--bg-surface)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
          <h2 class="section-title">${t("phase2_title")}</h2>
          <span class="badge badge-blue">Phase 2 Preview</span>
        </div>
        <p class="muted" style="margin:0 0 10px">
          Insurers verify hospital visits and QR check-in tickets directly against hospital HFR records to speed up cashless claim settlement.
        </p>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${DATA.appointments
            .map((apt) => {
              const member = getProfileById(apt.profileId);
              return `
              <div style="background:#fff;border:1px solid var(--border-color);border-radius:10px;padding:10px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                  <strong style="font-size:0.84rem">${apt.ticketCode} • ${member.name}</strong>
                  <span class="badge ${apt.insurerVerified ? "badge-green" : "badge-amber"}">
                    ${apt.insurerVerified ? "Verified for Claim" : "Pending Verification"}
                  </span>
                </div>
                <div class="muted" style="margin:4px 0 8px">${apt.hospitalName} (${apt.hfrId}) • ${apt.claimAmount}</div>
                <button type="button" class="btn btn-outline btn-sm" data-verify-insurer="${apt.id}">
                  ${apt.insurerVerified ? "View Insurer Audit Log" : "Run Direct Ticket Verification"}
                </button>
              </div>`;
            })
            .join("")}
        </div>
      </section>
    `;
  }

  function renderSettings() {
    const pct = Math.round(state.fontScale * 100);
    const themes = [
      { id: "slate", label: "Calm Slate", color: "#4a6460" },
      { id: "blue", label: "Ocean Blue", color: "#2b5b84" }
    ];
    const authUser = state.authUser;
    const authName = authUser
      ? [authUser.firstName, authUser.lastName].filter(Boolean).join(" ") || "Queueless User"
      : "Guest";

    return `
      <div class="greeting">
        <p class="eyebrow">Preferences &amp; Accessibility</p>
        <h1 class="page-title">${t("settings_title")}</h1>
      </div>

      ${
        authUser
          ? `
      <!-- Account & One-Time Session -->
      <section class="card" aria-label="Account and session">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
          <div>
            <p class="settings-label" style="margin-bottom:4px">One-Time Login Session</p>
            <div style="font-weight:700;font-size:1rem">${escapeHtml(authName)}</div>
            <div class="muted">${escapeHtml(authUser.countryCode || "+91")} ${escapeHtml(authUser.phoneNumber)}</div>
            <span class="badge ${authUser.phoneVerified ? "badge-green" : "badge-blue"}" style="margin-top:6px">
              ${authUser.phoneVerified ? "✓ Phone Verified • 24h Session" : "✓ Signed In • 24h Session"}
            </span>
          </div>
          <button type="button" id="settings-logout-btn" class="btn btn-outline btn-sm">Logout</button>
        </div>
        ${
          !authUser.hasMpin
            ? `
          <div class="divider" style="margin:12px 0"></div>
          <p class="settings-label">Set MPIN for Fast Login</p>
          <form id="settings-set-mpin-form" class="inline-mpin-form">
            <input id="settings-new-mpin" type="password" inputmode="numeric" maxlength="6" class="form-control" placeholder="Create 4-6 digit MPIN" required />
            <button type="submit" class="btn btn-primary btn-sm">Save MPIN</button>
          </form>`
            : ""
        }
      </section>`
          : ""
      }

      <!-- Text Size Controls -->
      <section class="card" aria-label="Text size settings">
        <p class="settings-label">Text Size</p>
        <div class="font-size-bar">
          <button type="button" id="settings-font-dec" class="font-step-btn" aria-label="Decrease text size">A-</button>
          <button type="button" id="settings-font-reset" class="font-step-btn" aria-label="Reset text size to default">Reset</button>
          <button type="button" id="settings-font-inc" class="font-step-btn" aria-label="Increase text size">A+</button>
          <span id="settings-font-pct" class="font-scale-pill">${pct}%</span>
        </div>
        <input
          type="range"
          id="settings-font-slider"
          class="font-slider"
          min="0.88"
          max="1.25"
          step="0.01"
          value="${state.fontScale}"
          aria-label="Adjust text size"
        />
        <div class="font-preview">
          <strong>Live Preview</strong>
          <span>VMMC &amp; Safdarjung Hospital • Orthopedics at 10:15 AM</span>
        </div>
      </section>

      <!-- Look & Feel + Motion Controls -->
      <section class="card" aria-label="Look and feel settings">
        <p class="settings-label">Look &amp; Feel</p>

        <div class="toggle-row">
          <div>
            <div style="font-size:0.88rem;font-weight:600">Reduce Motion</div>
            <div class="muted" style="font-size:0.76rem">Cancel all animations, transitions, and swipe effects</div>
          </div>
          <label class="switch" aria-label="Reduce motion">
            <input type="checkbox" id="setting-reduce-motion" ${state.reduceMotion ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="toggle-row">
          <div>
            <div style="font-size:0.88rem;font-weight:600">High Contrast</div>
            <div class="muted" style="font-size:0.76rem">Sharper borders and darker text for easier reading</div>
          </div>
          <label class="switch" aria-label="High contrast mode">
            <input type="checkbox" id="setting-high-contrast" ${state.highContrast ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="toggle-row">
          <div>
            <div style="font-size:0.88rem;font-weight:600">Compact Layout</div>
            <div class="muted" style="font-size:0.76rem">Tighter card padding to fit more info on screen</div>
          </div>
          <label class="switch" aria-label="Compact layout">
            <input type="checkbox" id="setting-compact-ui" ${state.compactUi ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="toggle-row">
          <div>
            <div style="font-size:0.88rem;font-weight:600">Full-Width View</div>
            <div class="muted" style="font-size:0.76rem">Expand app frame across wider desktop screens</div>
          </div>
          <label class="switch" aria-label="Full-width view">
            <input type="checkbox" id="setting-wide-layout" ${state.wideLayout ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="divider" style="margin:10px 0 12px"></div>
        <p class="settings-label">Accent Theme</p>
        <div class="swatch-row" role="group" aria-label="Accent theme">
          ${themes
            .map(
              (th) => `
            <button type="button" class="swatch-btn ${state.theme === th.id ? "active" : ""}" data-theme-pick="${th.id}">
              <span class="swatch-dot" style="background:${th.color}"></span>
              <span>${th.label}</span>
            </button>`
            )
            .join("")}
        </div>
      </section>

      <!-- Family Health Account & Consent -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <h2 class="section-title">${t("family_title")}</h2>
            <p class="muted" style="margin:2px 0 0">Central family account with per-profile privacy &amp; guardian consent</p>
          </div>
          <button type="button" id="add-member-btn" class="btn btn-primary btn-sm">+ Add Member</button>
        </div>
      </section>

      <div style="display:flex;flex-direction:column;gap:10px">
        ${DATA.profiles
          .map((p) => {
            const isCurrent = p.id === state.activeProfileId;
            const disabledConsent = p.selfManaged;
            return `
            <article class="card" style="${isCurrent ? "border:2px solid var(--brand-primary)" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
                <div style="display:flex;align-items:center;gap:10px">
                  <div class="avatar-dot" style="width:38px;height:38px;font-size:13px">${p.initials}</div>
                  <div>
                    <div style="font-weight:700;font-size:0.94rem">${p.name}</div>
                    <div class="muted">${p.relation} • ${p.age} yrs • Blood ${p.bloodGroup}</div>
                    <div class="muted" style="font-size:0.72rem">ABHA: ${p.abhaId}</div>
                  </div>
                </div>
                <button type="button" class="btn ${isCurrent ? "btn-secondary" : "btn-outline"} btn-sm" data-switch-profile="${p.id}">
                  ${isCurrent ? "Active" : "Switch"}
                </button>
              </div>

              <div class="divider" style="margin:10px 0"></div>

              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <strong style="font-size:0.8rem">Data Sharing &amp; Consent Settings</strong>
                <span class="badge ${p.selfManaged ? "badge-amber" : "badge-blue"}">
                  ${p.selfManaged ? "🔒 Self-Controlled (Adult)" : p.isDependent ? "Guardian Managed" : "Primary Owner"}
                </span>
              </div>

              ${renderConsentToggle(p, "qrReception", "One-Time QR Reception Check-In", "Share name, slot & allergies at desk", disabledConsent)}
              ${renderConsentToggle(p, "doctorVault", "Doctor Vault Access", "Allow consulting doctor to view reports", disabledConsent)}
              ${renderConsentToggle(p, "schemeMatching", "Automated Scheme Matching", "Check eligibility for PM-JAY / UDID", disabledConsent)}
              ${renderConsentToggle(p, "insurerVerify", "Phase-2 Insurer Ticket Verification", "Allow insurer to verify visit tickets", disabledConsent)}
            </article>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderConsentToggle(profile, key, label, sub, disabled) {
    const checked = profile.consent[key] ? "checked" : "";
    const disAttr = disabled ? "disabled" : "";
    return `
      <div class="toggle-row">
        <div>
          <div style="font-size:0.82rem;font-weight:600">${label}</div>
          <div class="muted" style="font-size:0.72rem">${disabled ? "Controlled solely by " + profile.name : sub}</div>
        </div>
        <label class="switch" aria-label="${label} for ${profile.name}">
          <input type="checkbox" ${checked} ${disAttr} data-consent-profile="${profile.id}" data-consent-key="${key}" />
          <span class="slider"></span>
        </label>
      </div>
    `;
  }

  // ---------------- INTERACTIVE MODALS ----------------

  function openQrCheckInModal(aptId) {
    const apt = DATA.appointments.find((a) => a.id === aptId) || DATA.appointments[0];
    const member = getProfileById(apt.profileId);
    state.qrSecondsRemaining = 900;

    const qrSvg = generateQrSvg(`${apt.ticketCode}:${member.abhaId}:${Date.now()}`);
    const attachedNames = apt.attachedRecords
      .map((rid) => DATA.vaultRecords.find((r) => r.id === rid))
      .filter(Boolean);

    openModal(
      "One-Time QR Reception Check-In",
      `
      <div class="qr-box">
        ${qrSvg}
        <div style="font-weight:700;font-size:0.92rem;color:var(--brand-primary-dark)">${apt.ticketCode}</div>
        <div class="qr-timer" id="qr-countdown">Valid for 15:00 • Single-Use Token</div>
        <div class="muted" style="font-size:0.76rem">Show this at <strong>${apt.hospitalName}</strong> reception to skip registration lines.</div>
      </div>

      <div class="card" style="background:var(--bg-subtle)">
        <div style="font-weight:700;font-size:0.82rem;margin-bottom:6px">Consent-Scoped Data Shared on Scan</div>
        <div style="font-size:0.8rem;display:flex;flex-direction:column;gap:4px">
          <div>✅ Patient: <strong>${member.name}</strong> (${member.age} yrs, ${member.bloodGroup})</div>
          <div>✅ Allergies: <strong>${member.allergies.join(", ")}</strong></div>
          <div>✅ Appointment: <strong>${apt.specialty} • ${apt.slot}</strong></div>
          ${attachedNames.map((r) => `<div>✅ Vault Record: <strong>${r.title}</strong></div>`).join("")}
        </div>
      </div>

      <button type="button" id="simulate-scan-btn" class="btn btn-secondary btn-block">
        ⚡ Simulate Reception Desk Scan
      </button>
      <div id="scan-result-box"></div>
      `
    );

    if (state.qrTimerInterval) clearInterval(state.qrTimerInterval);
    state.qrTimerInterval = setInterval(() => {
      state.qrSecondsRemaining = Math.max(0, state.qrSecondsRemaining - 1);
      const mins = String(Math.floor(state.qrSecondsRemaining / 60)).padStart(2, "0");
      const secs = String(state.qrSecondsRemaining % 60).padStart(2, "0");
      const el = document.getElementById("qr-countdown");
      if (el) el.textContent = `Valid for ${mins}:${secs} • Single-Use Token`;
    }, 1000);

    document.getElementById("simulate-scan-btn").addEventListener("click", () => {
      apt.checkedIn = true;
      apt.status = "Checked In via One-Time QR";
      const box = document.getElementById("scan-result-box");
      if (box) {
        box.innerHTML = `
          <div class="alert-banner alert-green" style="margin-top:6px">
            <span>✅</span>
            <div style="font-size:0.8rem">
              <strong>Reception Desk Verified!</strong> Token <code>${apt.ticketCode}</code> consumed.
              Queue Token <strong>#OPD-14</strong> issued directly — proceed to ${apt.specialty} room. Zero paper forms filled.
            </div>
          </div>`;
      }
      render();
      showToast("Checked in via One-Time QR — queue skipped!");
    });
  }

  function openBookingModal(hospitalId, slot) {
    const h = DATA.hospitals.find((x) => x.id === hospitalId);
    const defaultSpec = h.specialties[0];
    const p = getActiveProfile();
    const memberRecs = DATA.vaultRecords.filter((r) => r.profileId === p.id);

    openModal(
      "Confirm Hospital Visit",
      `
      <div class="card" style="background:var(--bg-subtle)">
        <div style="font-weight:700">${h.name}</div>
        <div class="muted">${h.city} • Slot: <strong>${slot}</strong> (Today)</div>
        <div class="muted" style="margin-top:4px">Patient: <strong>${p.name}</strong> (${p.relation})</div>
      </div>

      <div class="form-group">
        <label for="book-spec-select">Department / Specialty</label>
        <select id="book-spec-select" class="form-control">
          ${h.specialties
            .map(
              (sp) => `<option value="${sp}" ${sp === defaultSpec ? "selected" : ""}>${sp}</option>`
            )
            .join("")}
        </select>
      </div>

      <div class="form-group">
        <label>Pre-attach Vault Records for QR Check-In</label>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${
            memberRecs.length === 0
              ? `<span class="muted">No records in Vault for this member yet.</span>`
              : memberRecs
                  .map(
                    (r) => `
                  <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;font-weight:500">
                    <input type="checkbox" name="attach-rec" value="${r.id}" checked />
                    <span>${r.title}</span>
                  </label>`
                  )
                  .join("")
          }
        </div>
      </div>

      <button type="button" id="confirm-booking-btn" class="btn btn-primary btn-block">
        Confirm Visit &amp; Generate Check-In QR
      </button>
      `
    );

    document.getElementById("confirm-booking-btn").addEventListener("click", () => {
      const memberId = p.id;
      const spec = document.getElementById("book-spec-select").value;
      const attached = Array.from(document.querySelectorAll('input[name="attach-rec"]:checked')).map(
        (el) => el.value
      );
      const newId = "apt_" + Date.now();
      const newCode = "QL-OTK-" + Math.floor(1000 + Math.random() * 9000) + "-DL";

      DATA.appointments.unshift({
        id: newId,
        ticketCode: newCode,
        profileId: memberId,
        hospitalId: h.id,
        hospitalName: h.name,
        hfrId: h.hfrId,
        specialty: spec,
        dateLabel: "Today, 11 Dec 2026",
        slot,
        status: "Confirmed — Ready for QR Check-In",
        checkedIn: false,
        attachedRecords: attached,
        insurerVerified: false,
        claimAmount: "₹1,200 (OPD Consultation)"
      });

      state.activeProfileId = memberId;
      updateHeaderProfile();
      showToast(`Appointment booked at ${h.name}!`);
      openQrCheckInModal(newId);
      render();
    });
  }

  function openInsurerVerifyModal(aptId) {
    const apt = DATA.appointments.find((a) => a.id === aptId);
    const member = getProfileById(apt.profileId);

    openModal(
      "Phase 2: Insurer Ticket Verification",
      `
      <div class="alert-banner alert-blue">
        <span>🏦</span>
        <div style="font-size:0.8rem">
          <strong>NHCX / Insurer Gateway Simulation</strong><br/>
          Verifies hospital check-in &amp; appointment ticket directly without paper claim forms.
        </div>
      </div>
      <div class="kv-grid">
        <div class="kv-item"><span class="kv-label">Ticket Code</span><span class="kv-val">${apt.ticketCode}</span></div>
        <div class="kv-item"><span class="kv-label">Patient</span><span class="kv-val">${member.name}</span></div>
        <div class="kv-item"><span class="kv-label">Hospital HFR ID</span><span class="kv-val">${apt.hfrId}</span></div>
        <div class="kv-item"><span class="kv-label">Estimated Claim</span><span class="kv-val">${apt.claimAmount}</span></div>
      </div>
      <button type="button" id="run-insurer-verify-btn" class="btn btn-secondary btn-block">
        ${apt.insurerVerified ? "✓ Ticket Already Verified" : "Verify Visit Ticket with Insurer"}
      </button>
      <div id="insurer-verify-output">
        ${
          apt.insurerVerified
            ? `<div class="alert-banner alert-green"><span>✅</span><div style="font-size:0.8rem">Cryptographic visit proof confirmed. Claim fast-tracked for settlement.</div></div>`
            : ""
        }
      </div>
      `
    );

    document.getElementById("run-insurer-verify-btn").addEventListener("click", () => {
      apt.insurerVerified = true;
      document.getElementById("insurer-verify-output").innerHTML = `
        <div class="alert-banner alert-green">
          <span>✅</span>
          <div style="font-size:0.8rem">
            <strong>Verified by Insurer!</strong> Hospital visit at ${apt.hospitalName} matched with ABHA ${member.abhaId}.
          </div>
        </div>`;
      render();
      showToast("Phase-2 Insurer Verification complete!");
    });
  }

  function openAddRecordModal() {
    const p = getActiveProfile();
    openModal(
      `Add Structured Record (${p.name})`,
      `
      <div class="form-group">
        <label for="rec-cat">Record Type</label>
        <select id="rec-cat" class="form-control">
          <option value="disability">UDID / Disability Certificate (Structured)</option>
          <option value="prescription">Prescription</option>
          <option value="report">Lab / Diagnostic Report</option>
          <option value="insurance">Insurance Document</option>
        </select>
      </div>
      <div class="form-group">
        <label for="rec-title">Document Title</label>
        <input id="rec-title" class="form-control" type="text" placeholder="e.g., UDID Certificate or Blood Sugar Report" value="UDID Renewal Certificate" />
      </div>
      <div class="form-group">
        <label for="rec-attr1">Key Attribute 1 (e.g., UDID # / Policy # / Diagnosis)</label>
        <input id="rec-attr1" class="form-control" type="text" value="DL0710519540991122" />
      </div>
      <div class="form-group">
        <label for="rec-attr2">Key Attribute 2 (e.g., Disability % / Sum Insured)</label>
        <input id="rec-attr2" class="form-control" type="text" value="65%" />
      </div>
      <div class="form-group">
        <label for="rec-expiry">Valid Until / Expiry Date</label>
        <input id="rec-expiry" class="form-control" type="date" value="2031-12-31" />
      </div>
      <button type="button" id="save-record-btn" class="btn btn-primary btn-block">Encrypt &amp; Save to Vault</button>
      `
    );

    document.getElementById("save-record-btn").addEventListener("click", () => {
      const cat = document.getElementById("rec-cat").value;
      const title = document.getElementById("rec-title").value.trim() || "Health Document";
      const a1 = document.getElementById("rec-attr1").value.trim() || "Verified";
      const a2 = document.getElementById("rec-attr2").value.trim() || "N/A";
      const exp = document.getElementById("rec-expiry").value || "2030-01-01";

      const structured =
        cat === "disability"
          ? {
              "UDID Number": a1,
              "Disability Percentage": a2,
              "Disability Type": "Locomotor / Assessed",
              "Validity / Expiry": exp
            }
          : {
              "Reference / ID": a1,
              "Key Value": a2,
              "Validity / Date": exp,
              "Encryption": "AES-256"
            };

      DATA.vaultRecords.unshift({
        id: "rec_" + Date.now(),
        profileId: p.id,
        category: cat,
        title,
        issuer: "Uploaded via Queueless Mobile",
        date: "2026-12-11",
        encrypted: true,
        structured,
        expiryWarning: false
      });

      closeModal();
      render();
      showToast("Encrypted structured record saved to Vault!");
    });
  }

  function openAddMemberModal() {
    openModal(
      "Add Family Member",
      `
      <div class="form-group">
        <label for="mem-name">Full Name</label>
        <input id="mem-name" class="form-control" type="text" placeholder="e.g., Sunita Sharma" />
      </div>
      <div class="form-group">
        <label for="mem-rel">Relation</label>
        <select id="mem-rel" class="form-control">
          <option value="Mother (Elderly Dependent)">Mother (Elderly Dependent)</option>
          <option value="Daughter (Dependent)">Daughter (Dependent)</option>
          <option value="Spouse (Adult)">Spouse (Adult — Self-Managed)</option>
        </select>
      </div>
      <div class="form-group">
        <label for="mem-age">Age</label>
        <input id="mem-age" class="form-control" type="number" value="68" min="0" max="115" />
      </div>
      <button type="button" id="save-member-btn" class="btn btn-primary btn-block">Create Linked Family Profile</button>
      `
    );

    document.getElementById("save-member-btn").addEventListener("click", () => {
      const name = document.getElementById("mem-name").value.trim() || "Sunita Sharma";
      const rel = document.getElementById("mem-rel").value;
      const age = parseInt(document.getElementById("mem-age").value, 10) || 68;
      const initials = name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      const isAdultSelf = rel.includes("Adult");

      const newProfile = {
        id: "p_" + Date.now(),
        name,
        initials,
        relation: rel,
        age,
        gender: "Female",
        abhaId: `14-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-1102`,
        bloodGroup: "B+",
        incomeBracket: age >= 60 ? "Senior / Pensioner" : "Dependent",
        isDependent: !isAdultSelf,
        selfManaged: isAdultSelf,
        allergies: ["None recorded"],
        chronicConditions: [],
        consent: {
          qrReception: true,
          doctorVault: !isAdultSelf,
          schemeMatching: true,
          insurerVerify: !isAdultSelf
        }
      };

      DATA.profiles.push(newProfile);
      state.activeProfileId = newProfile.id;
      updateHeaderProfile();
      closeModal();
      render();
      showToast(`${name} added to Family Health Account!`);
    });
  }

  function renderProfileDrawer() {
    if (!profileDrawerInner) return;
    profileDrawerInner.innerHTML = `
      <div class="profile-drawer-list" role="menu" aria-label="Family profiles">
        ${DATA.profiles
          .map((p) => {
            const active = p.id === state.activeProfileId;
            return `
            <button type="button" class="profile-drawer-item ${active ? "active" : ""}" role="menuitemradio" aria-checked="${active}" data-drawer-profile="${p.id}">
              <span style="display:flex;align-items:center;gap:8px;min-width:0">
                <span class="avatar-dot" style="width:28px;height:28px;font-size:10px">${p.initials}</span>
                <span style="min-width:0">
                  <span style="display:block;font-weight:650;font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</span>
                  <span class="muted" style="display:block;font-size:0.68rem">${p.relation} • ${p.age} yrs</span>
                </span>
              </span>
              <span class="badge ${active ? "badge-blue" : "badge-green"}" style="font-size:0.68rem;padding:2px 8px">${active ? "Active" : "Switch"}</span>
            </button>`;
          })
          .join("")}
      </div>
    `;

    profileDrawerInner.querySelectorAll("[data-drawer-profile]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextId = btn.dataset.drawerProfile;
        if (nextId !== state.activeProfileId) {
          state.activeProfileId = nextId;
          updateHeaderProfile();
          render(!state.reduceMotion);
          showToast(`Switched to ${getActiveProfile().name}`);
        }
        setProfileDrawer(false);
      });
    });
  }

  function setProfileDrawer(open) {
    state.profileExpanded = open;
    if (open) renderProfileDrawer();
    profilePillBtn.classList.toggle("is-expanded", open);
    profilePillBtn.setAttribute("aria-expanded", String(open));
    profileDrawer.classList.toggle("open", open);
    profileDrawer.setAttribute("aria-hidden", String(!open));
  }

  function toggleProfileDrawer() {
    setProfileDrawer(!state.profileExpanded);
  }

  function openProfileSwitcher() {
    toggleProfileDrawer();
  }

  // ---------------- MAIN RENDER & EVENT DELEGATION ----------------

  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const isActive = btn.dataset.tab === tab;
      btn.classList.toggle("active", isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    const reduce = state.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clearTimeout(switchTab._t);
    if (reduce) { render(false); mainEl.scrollTop = 0; return; }
    mainEl.classList.add("leaving");
    switchTab._t = setTimeout(() => {
      mainEl.classList.remove("leaving");
      render(true);
      mainEl.scrollTop = 0;
    }, 200);
  }

  // Collapsible sections (vault records, consent settings) with smooth height animation
  function makeCollapsible(head, nodes, open) {
    const wrap = document.createElement("div");
    wrap.className = "collapse" + (open ? " open" : "");
    const inner = document.createElement("div");
    inner.className = "collapse-inner";
    wrap.appendChild(inner);
    nodes[0].parentNode.insertBefore(wrap, nodes[0]);
    nodes.forEach((n) => inner.appendChild(n));
    head.classList.add("collapse-head");
    head.setAttribute("role", "button");
    head.setAttribute("tabindex", "0");
    head.setAttribute("aria-expanded", String(!!open));
    head.insertAdjacentHTML("beforeend", '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');
    const toggle = () => {
      const isOpen = wrap.classList.toggle("open");
      head.setAttribute("aria-expanded", String(isOpen));
    };
    head.addEventListener("click", toggle);
    head.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  }

  function enhanceCollapsibles() {
    mainEl.querySelectorAll("article.card > .kv-grid").forEach((kv) => {
      const head = kv.parentElement.firstElementChild;
      makeCollapsible(head, [kv], !!head.querySelector(".badge-amber"));
    });
    mainEl.querySelectorAll("article.card > .divider").forEach((div) => {
      const art = div.parentElement;
      const head = div.nextElementSibling;
      const rows = Array.from(art.querySelectorAll(":scope > .toggle-row"));
      if (head && rows.length) makeCollapsible(head, rows, false);
    });
  }

  function render(animate = false) {
    let html = "";
    if (state.activeTab === "home") html = renderHome();
    else if (state.activeTab === "book") html = renderBook();
    else if (state.activeTab === "vault") html = renderVault();
    else if (state.activeTab === "schemes") html = renderSchemes();
    else if (state.activeTab === "settings") html = renderSettings();

    mainEl.classList.toggle("animate-in", animate && !state.reduceMotion);
    mainEl.innerHTML = html;
    attachViewListeners();
    enhanceCollapsibles();
  }

  function attachViewListeners() {
    mainEl.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => switchTab(el.dataset.goto));
    });

    mainEl.querySelectorAll("[data-open-qr]").forEach((el) => {
      if (el.classList.contains("btn-white")) {
        el.addEventListener("pointerdown", () => {
          if (state.reduceMotion) return;
          el.classList.remove("is-swiping");
          void el.offsetWidth;
          el.classList.add("is-swiping");
        });
        el.addEventListener("animationend", () => el.classList.remove("is-swiping"));
      }
      el.addEventListener("click", () => openQrCheckInModal(el.dataset.openQr));
    });

    mainEl.querySelectorAll("[data-verify-insurer]").forEach((el) => {
      el.addEventListener("click", () => openInsurerVerifyModal(el.dataset.verifyInsurer));
    });

    // Book tab listeners
    const searchInput = document.getElementById("hospital-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.hospitalQuery = e.target.value;
        render();
        const refocused = document.getElementById("hospital-search-input");
        if (refocused) {
          refocused.focus();
          refocused.setSelectionRange(refocused.value.length, refocused.value.length);
        }
      });
    }

    const nearMeBtn = document.getElementById("near-me-btn");
    if (nearMeBtn) {
      nearMeBtn.addEventListener("click", () => {
        state.hospitalFilter = "nearby";
        render();
        showToast("Showing hospitals within 5 km of New Delhi");
      });
    }

    mainEl.querySelectorAll("[data-hfilter]").forEach((el) => {
      el.addEventListener("click", () => {
        state.hospitalFilter = el.dataset.hfilter;
        render();
      });
    });

    mainEl.querySelectorAll("[data-book-hospital]").forEach((el) => {
      el.addEventListener("click", () =>
        openBookingModal(el.dataset.bookHospital, el.dataset.bookSlot)
      );
    });

    // Vault tab listeners
    mainEl.querySelectorAll("[data-vfilter]").forEach((el) => {
      el.addEventListener("click", () => {
        state.vaultFilter = el.dataset.vfilter;
        render();
      });
    });

    const addRecBtn = document.getElementById("add-record-btn");
    if (addRecBtn) addRecBtn.addEventListener("click", openAddRecordModal);

    const reqAccessBtn = document.getElementById("request-adult-access-btn");
    if (reqAccessBtn) {
      reqAccessBtn.addEventListener("click", () => {
        const p = getActiveProfile();
        p.accessGrantedByOwner = true;
        render();
        showToast(`Consent approved by ${p.name}`);
      });
    }

    // Settings & Look and Feel listeners
    const syncFontControls = () => {
      const pctEl = document.getElementById("settings-font-pct");
      const sliderEl = document.getElementById("settings-font-slider");
      if (pctEl) pctEl.textContent = `${Math.round(state.fontScale * 100)}%`;
      if (sliderEl) sliderEl.value = String(state.fontScale);
    };

    const setFontScale = (next) => {
      state.fontScale = Math.min(1.25, Math.max(0.88, +next.toFixed(2)));
      applyAppearance();
      savePrefs();
      syncFontControls();
    };

    const sFontInc = document.getElementById("settings-font-inc");
    if (sFontInc) sFontInc.addEventListener("click", () => setFontScale(state.fontScale + 0.06));

    const sFontDec = document.getElementById("settings-font-dec");
    if (sFontDec) sFontDec.addEventListener("click", () => setFontScale(state.fontScale - 0.06));

    const sFontReset = document.getElementById("settings-font-reset");
    if (sFontReset) {
      sFontReset.addEventListener("click", () => {
        setFontScale(1);
        showToast("Text size reset to 100%");
      });
    }

    const sFontSlider = document.getElementById("settings-font-slider");
    if (sFontSlider) {
      sFontSlider.addEventListener("input", (e) => setFontScale(parseFloat(e.target.value)));
    }

    const sReduceMotion = document.getElementById("setting-reduce-motion");
    if (sReduceMotion) {
      sReduceMotion.addEventListener("change", (e) => {
        state.reduceMotion = e.target.checked;
        applyAppearance();
        savePrefs();
        showToast(state.reduceMotion ? "Reduce motion enabled — animations disabled" : "Animations enabled");
      });
    }

    const sHighContrast = document.getElementById("setting-high-contrast");
    if (sHighContrast) {
      sHighContrast.addEventListener("change", (e) => {
        state.highContrast = e.target.checked;
        applyAppearance();
        savePrefs();
        showToast(state.highContrast ? "High contrast enabled" : "Standard contrast restored");
      });
    }

    const sCompactUi = document.getElementById("setting-compact-ui");
    if (sCompactUi) {
      sCompactUi.addEventListener("change", (e) => {
        state.compactUi = e.target.checked;
        applyAppearance();
        savePrefs();
        showToast(state.compactUi ? "Compact layout enabled" : "Comfortable layout enabled");
      });
    }

    const sWideLayout = document.getElementById("setting-wide-layout");
    if (sWideLayout) {
      sWideLayout.addEventListener("change", (e) => {
        state.wideLayout = e.target.checked;
        applyAppearance();
        savePrefs();
      });
    }

    mainEl.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.themePick;
        applyAppearance();
        savePrefs();
        mainEl.querySelectorAll("[data-theme-pick]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        showToast(`Theme updated: ${btn.textContent.trim()}`);
      });
    });

    // Account session listeners (inside Settings)
    const logoutBtn = document.getElementById("settings-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await apiRequest("/api/auth/logout", { method: "POST" }).catch(() => {});
        lockToAuthGate("login");
        showAuthBanner("You have been logged out.", "success");
      });
    }

    const setMpinForm = document.getElementById("settings-set-mpin-form");
    if (setMpinForm) {
      setMpinForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const mpin = document.getElementById("settings-new-mpin").value;
          const res = await apiRequest("/api/auth/set-mpin", {
            method: "POST",
            body: JSON.stringify({ mpin })
          });
          state.authUser = res.user;
          render(false);
          showToast("MPIN saved for fast login!");
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    // Family section listeners (inside Settings)
    const addMemberBtn = document.getElementById("add-member-btn");
    if (addMemberBtn) addMemberBtn.addEventListener("click", openAddMemberModal);

    mainEl.querySelectorAll("[data-switch-profile]").forEach((el) => {
      el.addEventListener("click", () => {
        state.activeProfileId = el.dataset.switchProfile;
        updateHeaderProfile();
        render();
        showToast(`Active profile: ${getActiveProfile().name}`);
      });
    });

    mainEl.querySelectorAll("[data-consent-profile]").forEach((el) => {
      el.addEventListener("change", () => {
        const prof = getProfileById(el.dataset.consentProfile);
        if (prof && !prof.selfManaged) {
          prof.consent[el.dataset.consentKey] = el.checked;
          showToast(`Updated consent for ${prof.name}`);
        }
      });
    });
  }

  // Global Chrome Listeners
  document.querySelectorAll("[data-header-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.headerLang;
      if (nextLang === state.lang) return;
      state.lang = nextLang;
      savePrefs();
      applyStaticTranslations();
      render(false);
      showToast(state.lang === "hi" ? "भाषा हिन्दी में बदली गई" : "Language switched to English");
    });
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab === "insurance") {
        window.location.assign("/health-claims/");
        return;
      }
      switchTab(btn.dataset.tab);
    });
  });

  profilePillBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleProfileDrawer();
  });
  document.addEventListener("click", (e) => {
    if (state.profileExpanded && !e.target.closest(".app-header")) {
      setProfileDrawer(false);
    }
  });
  document.getElementById("modal-close-btn").addEventListener("click", closeModal);
  document.getElementById("switcher-close-btn").addEventListener("click", () => switcherModal.classList.remove("open"));
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  switcherModal.addEventListener("click", (e) => {
    if (e.target === switcherModal) switcherModal.classList.remove("open");
  });

  document.getElementById("toggle-frame-btn").addEventListener("click", () => {
    state.wideLayout = !state.wideLayout;
    applyAppearance();
    savePrefs();
    const sWide = document.getElementById("setting-wide-layout");
    if (sWide) sWide.checked = state.wideLayout;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (state.profileExpanded) setProfileDrawer(false);
    else if (switcherModal.classList.contains("open")) switcherModal.classList.remove("open");
    else if (modalOverlay.classList.contains("open")) closeModal();
  });

  // ---------------- ONE-TIME AUTHENTICATION (PHONE.EMAIL + MPIN) ----------------

  const phoneShellEl = document.getElementById("phone-shell");
  const authGateEl = document.getElementById("auth-gate");
  const authBannerEl = document.getElementById("auth-banner");
  const authLoginView = document.getElementById("auth-view-login");
  const authRegisterView = document.getElementById("auth-view-register");
  const authLangBtn = document.getElementById("auth-lang-btn");

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function showAuthBanner(message, type = "error") {
    if (!authBannerEl) return;
    authBannerEl.textContent = message;
    authBannerEl.className = `auth-banner ${type}`;
  }

  function clearAuthBanner() {
    if (!authBannerEl) return;
    authBannerEl.textContent = "";
    authBannerEl.className = "auth-banner hidden";
  }

  function setAuthSubview(name) {
    clearAuthBanner();
    authLoginView.classList.toggle("hidden", name !== "login");
    authRegisterView.classList.toggle("hidden", name !== "register");
  }

  function syncSignedInProfile(user) {
    state.authUser = user || null;
    const selfProfile = DATA.profiles.find((p) => p.id === "p_self");
    if (!selfProfile) return;
    if (user) {
      const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
      if (fullName) {
        selfProfile.name = fullName;
        selfProfile.initials = fullName
          .split(/\s+/)
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
      }
      if (user.dob) {
        const dobDate = new Date(user.dob);
        if (!Number.isNaN(dobDate.getTime())) {
          const now = new Date();
          let age = now.getFullYear() - dobDate.getFullYear();
          const m = now.getMonth() - dobDate.getMonth();
          if (m < 0 || (m === 0 && now.getDate() < dobDate.getDate())) age--;
          if (age >= 0 && age <= 120) selfProfile.age = age;
          selfProfile.dob = user.dob;
        }
      }
    }
  }

  function enterAppWithUser(user) {
    syncSignedInProfile(user);
    phoneShellEl.classList.remove("auth-checking", "auth-locked");
    authGateEl.classList.add("hidden");
    updateHeaderProfile();
    applyStaticTranslations();
    if (authLangBtn) authLangBtn.textContent = state.lang === "en" ? "हिन्दी" : "English";
    render(!state.reduceMotion);
  }

  function lockToAuthGate(subview = "login") {
    state.authUser = null;
    setProfileDrawer(false);
    closeModal();
    switcherModal.classList.remove("open");
    phoneShellEl.classList.remove("auth-checking");
    phoneShellEl.classList.add("auth-locked");
    authGateEl.classList.remove("hidden");
    setAuthSubview(subview);
    applyStaticTranslations();
    if (authLangBtn) authLangBtn.textContent = state.lang === "en" ? "हिन्दी" : "English";
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function playPhoneButtonSuccess() {
    const btn = document.getElementById("pe-custom-login-btn");
    if (!btn) return;
    if (state.reduceMotion) {
      btn.classList.remove("is-loading", "is-circle-done");
      btn.classList.add("is-success");
      await wait(300);
      return;
    }
    btn.classList.remove("is-loading");
    btn.classList.add("is-circle-done");
    await wait(500);
    btn.classList.remove("is-circle-done");
    btn.classList.add("is-success");
    await wait(950);
  }

  function resetPhoneButton() {
    const btn = document.getElementById("pe-custom-login-btn");
    if (!btn) return;
    btn.classList.remove("is-loading", "is-circle-done", "is-success");
  }

  function mountPhoneEmailWidget(mountId, clientId) {
    const mount = document.getElementById(mountId);
    if (!mount || !clientId) return;
    mount.innerHTML = `
      <div class="pe-hidden-widget" aria-hidden="true">
        <div class="pe_signin_button" data-client-id="${escapeHtml(clientId)}"></div>
      </div>
      <button class="pe-morph-btn" id="pe-custom-login-btn" type="button">
        <span class="pe-morph-btn__label">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z"/>
          </svg>
          <span>Sign in With Phone</span>
        </span>
        <span class="pe-morph-btn__spinner" aria-hidden="true"></span>
        <span class="pe-morph-btn__success" aria-hidden="true">Successful</span>
      </button>
    `;

    const customBtn = document.getElementById("pe-custom-login-btn");
    customBtn.addEventListener("click", () => {
      if (customBtn.classList.contains("is-loading") || customBtn.classList.contains("is-success")) return;
      const peBtn = mount.querySelector("#btn_ph_login");
      if (!peBtn) {
        showToast("Loading Phone.email OTP...");
        return;
      }
      customBtn.classList.remove("is-circle-done", "is-success");
      customBtn.classList.add("is-loading");
      state.pePopupVerifying = false;

      const onWindowFocus = () => {
        setTimeout(() => {
          if (!state.pePopupVerifying && customBtn.isConnected && customBtn.classList.contains("is-loading")) {
            customBtn.classList.remove("is-loading");
          }
        }, 1500);
        window.removeEventListener("focus", onWindowFocus);
      };
      window.addEventListener("focus", onWindowFocus);

      peBtn.click();
    });

    const oldScript = document.getElementById("pe-signin-script");
    if (oldScript) oldScript.remove();
    const script = document.createElement("script");
    script.id = "pe-signin-script";
    script.src = "https://www.phone.email/sign_in_button_v1.js";
    script.async = true;
    mount.appendChild(script);
  }

  function renderClientIdSetupBlock() {
    return `
      <form id="pe-setup-form" style="display:flex;flex-direction:column;gap:10px">
        <div class="alert-banner alert-blue">
          <span>ℹ️</span>
          <div style="font-size:0.82rem">Enter your <strong>Phone.email Client ID</strong> from <code>admin.phone.email</code> to enable live SMS OTP verification.</div>
        </div>
        <div class="form-group">
          <label for="pe-client-id-input">Phone.email Client ID</label>
          <input id="pe-client-id-input" type="text" class="form-control" placeholder="e.g. 11451901254713599254" required />
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save Client ID &amp; Load OTP Widget</button>
      </form>
    `;
  }

  function bindClientIdSetupForm(onSaved) {
    const form = document.getElementById("pe-setup-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const clientId = document.getElementById("pe-client-id-input").value.trim();
      try {
        const res = await apiRequest("/api/setup/phone-email", {
          method: "POST",
          body: JSON.stringify({ clientId })
        });
        state.authConfig.phoneEmailClientId = res.phoneEmailClientId;
        state.authConfig.phoneEmailConfigured = true;
        onSaved(res.phoneEmailClientId);
      } catch (err) {
        closeModal();
        showAuthBanner(err.message, "error");
      }
    });
  }

  function openRegisterOtpModal(pendingReg) {
    state.phonePurpose = "register";
    state.pendingRegistration = pendingReg;
    const clientId = state.authConfig.phoneEmailClientId;
    openModal(
      "Verify Mobile via OTP",
      `
      <div style="display:flex;flex-direction:column;gap:12px">
        ${
          clientId
            ? `<div class="muted">Verify your mobile number via Phone.email to finish creating your Queueless account.</div>
               <div id="pe-login-mount" class="pe-mount-box"></div>`
            : `${renderClientIdSetupBlock()}
               <div id="pe-login-mount" class="pe-mount-box hidden"></div>`
        }
      </div>
      `
    );
    if (clientId) {
      mountPhoneEmailWidget("pe-login-mount", clientId);
    } else {
      bindClientIdSetupForm((savedId) => {
        const form = document.getElementById("pe-setup-form");
        if (form) form.remove();
        const mount = document.getElementById("pe-login-mount");
        mount.classList.remove("hidden");
        mountPhoneEmailWidget("pe-login-mount", savedId);
      });
    }
  }

  function openOtpModal() {
    state.phonePurpose = "login";
    const clientId = state.authConfig.phoneEmailClientId;
    openModal(
      "One-Time Login with OTP",
      `
      <div style="display:flex;flex-direction:column;gap:12px">
        ${
          clientId
            ? `<div class="muted">Verify your mobile number via Phone.email. Your session stays active for 24 hours.</div>
               <div id="pe-login-mount" class="pe-mount-box"></div>`
            : `${renderClientIdSetupBlock()}
               <div id="pe-login-mount" class="pe-mount-box hidden"></div>`
        }
      </div>
      `
    );
    if (clientId) {
      mountPhoneEmailWidget("pe-login-mount", clientId);
    } else {
      bindClientIdSetupForm((savedId) => {
        const form = document.getElementById("pe-setup-form");
        if (form) form.remove();
        const mount = document.getElementById("pe-login-mount");
        mount.classList.remove("hidden");
        mountPhoneEmailWidget("pe-login-mount", savedId);
      });
    }
  }

  function openForgotMpinModal() {
    state.phonePurpose = "reset_mpin";
    const clientId = state.authConfig.phoneEmailClientId;
    openModal(
      "Reset MPIN",
      `
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="form-group">
          <label for="reset-new-mpin">New MPIN (4-6 digits)</label>
          <input id="reset-new-mpin" type="password" inputmode="numeric" maxlength="6" class="form-control" placeholder="Enter new 4-6 digit MPIN" required />
        </div>
        ${
          clientId
            ? `<div class="muted">Enter your new MPIN above, then verify your phone number via Phone.email to reset it.</div>
               <div id="pe-reset-mount" class="pe-mount-box"></div>`
            : `${renderClientIdSetupBlock()}
               <div id="pe-reset-mount" class="pe-mount-box hidden"></div>`
        }
      </div>
      `
    );
    if (clientId) {
      mountPhoneEmailWidget("pe-reset-mount", clientId);
    } else {
      bindClientIdSetupForm((savedId) => {
        const form = document.getElementById("pe-setup-form");
        if (form) form.remove();
        const mount = document.getElementById("pe-reset-mount");
        mount.classList.remove("hidden");
        mountPhoneEmailWidget("pe-reset-mount", savedId);
      });
    }
  }

  window.phoneEmailListener = async function (userObj) {
    const userJsonUrl = userObj && userObj.user_json_url;
    if (!userJsonUrl) {
      resetPhoneButton();
      showAuthBanner("Phone.email did not return a user_json_url.", "error");
      return;
    }
    state.pePopupVerifying = true;

    try {
      if (state.phonePurpose === "reset_mpin") {
        const newMpinInput = document.getElementById("reset-new-mpin");
        const newMpin = newMpinInput ? newMpinInput.value.trim() : "";
        if (!/^\d{4,6}$/.test(newMpin)) {
          resetPhoneButton();
          showAuthBanner("Enter a 4-6 digit New MPIN before completing OTP verification.", "error");
          return;
        }
        const res = await apiRequest("/api/auth/reset-mpin", {
          method: "POST",
          body: JSON.stringify({ user_json_url: userJsonUrl, newMpin })
        });
        await playPhoneButtonSuccess();
        closeModal();
        showAuthBanner(res.message || "MPIN reset successfully.", "success");
        return;
      }

      if (state.phonePurpose === "register") {
        const reg = state.pendingRegistration || {};
        const result = await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            ...reg,
            user_json_url: userJsonUrl
          })
        });
        state.pendingRegistration = null;
        await playPhoneButtonSuccess();
        closeModal();
        enterAppWithUser(result.user);
        showToast("Phone verified! Queueless account created.");
        return;
      }

      const result = await apiRequest("/api/auth/verify-phone", {
        method: "POST",
        body: JSON.stringify({ user_json_url: userJsonUrl })
      });
      await playPhoneButtonSuccess();
      closeModal();
      enterAppWithUser(result.user);
      showToast("Phone verified! Signed in for 24 hours.");
    } catch (err) {
      resetPhoneButton();
      closeModal();
      showAuthBanner(err.message, "error");
    } finally {
      state.pePopupVerifying = false;
    }
  };

  if (authLangBtn) {
    authLangBtn.addEventListener("click", () => {
      state.lang = state.lang === "en" ? "hi" : "en";
      savePrefs();
      applyStaticTranslations();
      authLangBtn.textContent = state.lang === "en" ? "हिन्दी" : "English";
    });
  }

  document.getElementById("auth-toggle-mpin").addEventListener("click", () => {
    const input = document.getElementById("auth-login-mpin");
    input.type = input.type === "password" ? "text" : "password";
  });

  document.getElementById("auth-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAuthBanner();
    const btn = document.getElementById("auth-login-submit");
    btn.disabled = true;
    try {
      const phoneNumber = document.getElementById("auth-login-mobile").value;
      const mpin = document.getElementById("auth-login-mpin").value;
      const result = await apiRequest("/api/auth/login-mpin", {
        method: "POST",
        body: JSON.stringify({ phoneNumber, mpin })
      });
      enterAppWithUser(result.user);
      showToast(`Namaste, ${[result.user.firstName, result.user.lastName].filter(Boolean).join(" ")}`);
    } catch (err) {
      showAuthBanner(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("auth-otp-btn").addEventListener("click", openOtpModal);
  document.getElementById("auth-forgot-btn").addEventListener("click", openForgotMpinModal);
  document.getElementById("auth-go-register").addEventListener("click", () => setAuthSubview("register"));
  document.getElementById("auth-back-login").addEventListener("click", () => setAuthSubview("login"));

  document.getElementById("auth-register-form").addEventListener("submit", (e) => {
    e.preventDefault();
    clearAuthBanner();
    const firstName = document.getElementById("auth-reg-first").value.trim();
    const lastName = document.getElementById("auth-reg-last").value.trim();
    const dob = document.getElementById("auth-reg-dob").value.trim();
    const phoneNumber = document.getElementById("auth-reg-mobile").value.replace(/\D/g, "").slice(-10);
    const mpin = document.getElementById("auth-reg-mpin").value.trim();

    if (!firstName) {
      showAuthBanner("First name is required.", "error");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(Date.parse(dob)) || new Date(dob) > new Date()) {
      showAuthBanner("Please enter a valid date of birth.", "error");
      return;
    }
    if (phoneNumber.length !== 10) {
      showAuthBanner("Enter a valid 10-digit mobile number.", "error");
      return;
    }
    if (!/^\d{4,6}$/.test(mpin)) {
      showAuthBanner("Create a 4 to 6 digit numeric MPIN.", "error");
      return;
    }

    openRegisterOtpModal({ firstName, lastName, dob, phoneNumber, mpin });
  });

  // Init
  async function init() {
    loadPrefs();
    applyAppearance();
    applyStaticTranslations();
    if (authLangBtn) authLangBtn.textContent = state.lang === "en" ? "हिन्दी" : "English";

    try {
      state.authConfig = await apiRequest("/api/config");
      const session = await apiRequest("/api/auth/session");
      if (session.authenticated && session.user) {
        enterAppWithUser(session.user);
      } else {
        lockToAuthGate("login");
      }
    } catch (_) {
      lockToAuthGate("login");
      showAuthBanner("Could not reach Queueless login server. Start with: node server.js", "error");
    }
  }

  init();
})();
