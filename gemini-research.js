const recentResearch = new Map();
const pendingResearch = new Map();
let geminiCooldownUntil = 0;

function retryDelaySeconds(response) {
  const value = response.headers?.get("retry-after");
  if (value) {
    const seconds = Number(value);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(86400, Math.ceil(seconds));
    const date = Date.parse(value);
    if (Number.isFinite(date)) return Math.min(86400, Math.max(1, Math.ceil((date - Date.now()) / 1000)));
  }
  return 60;
}

function rateLimitResult(seconds) {
  return { status: 429, body: { error: `Gemini is rate limited. Try again in about ${seconds} seconds.`, retryAfterSeconds: seconds } };
}

function officialSources(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((source) => {
    if (!source || typeof source.title !== "string" || typeof source.url !== "string") return [];
    try {
      const url = new URL(source.url);
      const host = url.hostname.toLowerCase();
      if (url.protocol !== "https:" || !(host === "gov.in" || host.endsWith(".gov.in") || host === "nic.in" || host.endsWith(".nic.in"))) return [];
      return [{ title: source.title.slice(0, 180), url: url.toString() }];
    } catch { return []; }
  }).slice(0, 8);
}

async function researchSyntheticSchemes(profile) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { status: 503, body: { error: "Gemini research is not configured. Add GEMINI_API_KEY to the main .env file." } };
  if (!profile || typeof profile !== "object" || Array.isArray(profile) || Object.keys(profile).length > 16) {
    return { status: 400, body: { error: "Synthetic document fields are missing or invalid." } };
  }
  const fields = Object.fromEntries(Object.entries(profile).filter(([key, value]) => /^[a-z_]{2,40}$/.test(key) && typeof value === "string" && value.length <= 200).slice(0, 16));
  if (!Object.keys(fields).length || !Object.values(fields).every((value) => value.includes("(fictional"))) {
    return { status: 400, body: { error: "Only fictional sample fields can be researched here." } };
  }
  const cacheKey = JSON.stringify([process.env.GEMINI_MODEL || "gemini-3.5-flash", fields]);
  const cached = recentResearch.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.result;
  if (pendingResearch.has(cacheKey)) return pendingResearch.get(cacheKey);
  if (geminiCooldownUntil > Date.now()) return rateLimitResult(Math.ceil((geminiCooldownUntil - Date.now()) / 1000));
  const pending = requestResearch(fields, apiKey);
  pendingResearch.set(cacheKey, pending);
  try {
    const result = await pending;
    if (result.status === 200) recentResearch.set(cacheKey, { result, expiresAt: Date.now() + 15 * 60 * 1000 });
    return result;
  } finally {
    pendingResearch.delete(cacheKey);
  }
}

async function requestResearch(fields, apiKey) {
  try {
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
    if (!/^[a-zA-Z0-9._-]+$/.test(model)) return { status: 500, body: { error: "Invalid GEMINI_MODEL configuration." } };
    const input = `Research Indian central and Odisha government health schemes for these fictional document fields. Use Google Search and cite direct official government pages. Return one JSON object with summary and results (up to 5). Each result must have title, status ("Possible match — verify" or "More information needed"), why, requirements, gaps, and sources [{title,url}]. Never claim confirmed eligibility. Return no result if official evidence is insufficient.\nSynthetic fields: ${JSON.stringify(fields)}`;
    const savedSource = "https://nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf";
    const limitedInput = `Use only the saved reference below. Do not browse or claim current eligibility. Return one JSON object with summary and results (at most one). The only candidate is Ayushman Bharat PM-JAY. Its general household route requires beneficiary-list verification; Indian citizens aged 70+ have an age-based route regardless of income. None of the fictional fields prove either route. If relevant, use status "More information needed", explain what is unknown, and include only this source URL: ${savedSource}. Each result has title, status, why, requirements, gaps, sources [{title,url}].\nFictional fields: ${JSON.stringify(fields)}`;
    const request = (grounded) => fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "content-type": "application/json", "Api-Revision": "2026-05-20" },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({ model, input: grounded ? input : limitedInput, ...(grounded ? { tools: [{ type: "google_search" }] } : {}), generation_config: { max_output_tokens: 2048 } }),
    });
    let fallbackUsed = false;
    let response = await request(true);
    if (response.status === 429) {
      fallbackUsed = true;
      response = await request(false);
    }
    if (response.status === 429) {
      const seconds = retryDelaySeconds(response);
      geminiCooldownUntil = Date.now() + seconds * 1000;
      return rateLimitResult(seconds);
    }
    if (response.ok) geminiCooldownUntil = 0;
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) return { status: 502, body: { error: "Gemini rejected the API key or its permissions." } };
      return { status: 502, body: { error: `Gemini request failed (HTTP ${response.status}).` } };
    }
    const content = payload?.output_text || payload?.steps?.filter(step => step.type === "model_output").flatMap(step => step.content || []).filter(part => part.type === "text").map(part => part.text).join("\n");
    if (typeof content !== "string") return { status: 502, body: { error: "Gemini returned no research text." } };
    const first = content.indexOf("{");
    const last = content.lastIndexOf("}");
    let parsed;
    try { parsed = JSON.parse(content.slice(first, last + 1)); }
    catch { return { status: 502, body: { error: "Gemini returned a response that could not be read." } }; }
    if (!parsed || !Array.isArray(parsed.results)) return { status: 502, body: { error: "Gemini returned an unexpected research result." } };
    const results = parsed.results.flatMap((item) => {
      if (!item || typeof item.title !== "string" || typeof item.why !== "string") return [];
      if (fallbackUsed && !/PM-JAY|Jan Arogya/i.test(item.title)) return [];
      const sources = officialSources(item.sources).filter(source => !fallbackUsed || source.url === savedSource);
      if (!sources.length) return [];
      return [{
        title: item.title.slice(0, 180),
        status: item.status === "Possible match — verify" ? item.status : "More information needed",
        why: item.why.slice(0, 1600),
        requirements: Array.isArray(item.requirements) ? item.requirements.filter(x => typeof x === "string").slice(0, 8) : [],
        gaps: Array.isArray(item.gaps) ? item.gaps.filter(x => typeof x === "string").slice(0, 8) : [],
        sources,
      }];
    }).slice(0, 5);
    return { status: 200, body: { summary: typeof parsed.summary === "string" ? parsed.summary.slice(0, 2400) : "Research completed.", results, notice: fallbackUsed ? "Google Search quota was unavailable. This limited preview used a saved PM-JAY reference and fictional inputs. Confirm current eligibility with the official authority." : "Fictional inputs. Check eligibility with the official scheme authority." } };
  } catch {
    return { status: 502, body: { error: "Could not complete Gemini research." } };
  }
}

module.exports = { researchSyntheticSchemes };
