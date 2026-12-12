const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ENV_PATH = path.join(__dirname, ".env");

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(ENV_PATH);

const PORT = Number(process.env.PORT) || 8000;
let PHONE_EMAIL_CLIENT_ID = (process.env.PHONE_EMAIL_CLIENT_ID || "").trim();
const ALLOWED_PHONE_HOSTS = (process.env.ALLOWED_PHONE_HOSTS || "user.phone.email")
  .split(",")
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

const STATIC_ROOT = __dirname;
const HEALTH_CLAIMS_DIR = "/Users/ayush/Downloads/health-claims/dist/client";
const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");

const SESSION_COOKIE_NAME = "queueless_sid";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const BLOCKED_STATIC_NAMES = new Set(["server.js", "package.json", "package-lock.json"]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

// --- JSON Store Helpers ---

function ensureStores() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2), "utf8");
  }
  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify({ sessions: {} }, null, 2), "utf8");
  }
}

function readJsonFile(filePath, fallback) {
  ensureStores();
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  ensureStores();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

function readUsers() {
  const data = readJsonFile(USERS_FILE, { users: [] });
  return Array.isArray(data.users) ? data.users : [];
}

function writeUsers(users) {
  writeJsonFile(USERS_FILE, { users });
}

function readSessions() {
  const data = readJsonFile(SESSIONS_FILE, { sessions: {} });
  return data.sessions && typeof data.sessions === "object" ? data.sessions : {};
}

function writeSessions(sessionsObj) {
  writeJsonFile(SESSIONS_FILE, { sessions: sessionsObj });
}

// --- Crypto & User Helpers ---

function hashMpin(mpin, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(String(mpin), salt, 32).toString("hex");
  return `${salt}:${derived}`;
}

function verifyMpinHash(mpin, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, expectedHex] = storedHash.split(":");
  const actualBuf = crypto.scryptSync(String(mpin), salt, 32);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    countryCode: user.countryCode,
    phoneNumber: user.phoneNumber,
    firstName: user.firstName,
    lastName: user.lastName,
    dob: user.dob || null,
    hasMpin: Boolean(user.mpinHash),
    phoneVerified: Boolean(user.phoneVerified),
    authProvider: user.authProvider || "mpin",
    verifiedAt: user.verifiedAt || null,
  };
}

// --- Phone.email HTTPS Verification ---

function fetchUserFromPhoneEmail(userJsonUrl) {
  return new Promise((resolve, reject) => {
    let parsedUrl;
    try {
      parsedUrl = new URL(userJsonUrl);
    } catch {
      return reject(new Error("Invalid user_json_url format"));
    }

    if (parsedUrl.protocol !== "https:") {
      return reject(new Error("user_json_url must use HTTPS"));
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const isAllowed = ALLOWED_PHONE_HOSTS.some(
      (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`)
    );
    if (!isAllowed) {
      return reject(new Error(`Untrusted user_json_url host: ${hostname}`));
    }

    const req = https.get(parsedUrl.toString(), { timeout: 8000 }, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        return reject(new Error(`Phone.email endpoint returned HTTP ${res.statusCode}`));
      }

      let data = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        data += chunk;
        if (data.length > 1024 * 64) {
          req.destroy(new Error("Response too large"));
        }
      });

      res.on("end", () => {
        try {
          const jsonData = JSON.parse(data);
          const user_country_code = jsonData.user_country_code;
          const user_phone_number = jsonData.user_phone_number;
          const user_first_name = jsonData.user_first_name || "";
          const user_last_name = jsonData.user_last_name || "";

          if (!user_phone_number) {
            return reject(new Error("Missing user_phone_number in Phone.email JSON"));
          }

          resolve({
            countryCode: String(user_country_code || "+91"),
            phoneNumber: normalizePhone(user_phone_number),
            firstName: String(user_first_name).trim(),
            lastName: String(user_last_name).trim(),
          });
        } catch (err) {
          reject(new Error(`Failed to parse Phone.email JSON: ${err.message}`));
        }
      });
    });

    req.on("timeout", () => {
      req.destroy(new Error("Timed out fetching user_json_url"));
    });

    req.on("error", (err) => {
      reject(new Error(`HTTPS request error: ${err.message}`));
    });
  });
}

// --- Persistent Signed Sessions ---

function signSessionId(sid) {
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(sid).digest("hex");
  return `${sid}.${sig}`;
}

function verifySignedSession(cookieVal) {
  if (!cookieVal || !cookieVal.includes(".")) return null;
  const [sid, sig] = cookieVal.split(".");
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(sid).digest("hex");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return sid;
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

function createSession(res, userId) {
  const sid = crypto.randomBytes(24).toString("hex");
  const sessions = readSessions();
  const now = Date.now();
  for (const [key, val] of Object.entries(sessions)) {
    if (!val || val.expiresAt < now) delete sessions[key];
  }
  sessions[sid] = { userId, expiresAt: now + SESSION_TTL_MS };
  writeSessions(sessions);

  const signed = signSessionId(sid);
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signed)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  );
}

function getAuthenticatedUser(req) {
  const cookies = parseCookies(req);
  const sid = verifySignedSession(cookies[SESSION_COOKIE_NAME]);
  if (!sid) return null;
  const sessions = readSessions();
  const session = sessions[sid];
  if (!session || session.expiresAt < Date.now()) {
    if (session) {
      delete sessions[sid];
      writeSessions(sessions);
    }
    return null;
  }
  const users = readUsers();
  return users.find((u) => u.id === session.userId) || null;
}

// --- HTTP Helpers ---

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate, private",
    Pragma: "no-cache",
    Vary: "Cookie",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 64) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON request body"));
      }
    });
    req.on("error", reject);
  });
}

function isLoopbackRequest(req) {
  const addr = req.socket && req.socket.remoteAddress;
  return addr === "127.0.0.1" || addr === "::1" || addr === "::ffff:127.0.0.1";
}

function savePhoneEmailClientIdToEnv(clientId) {
  const line = `PHONE_EMAIL_CLIENT_ID=${clientId}`;
  if (fs.existsSync(ENV_PATH)) {
    const content = fs.readFileSync(ENV_PATH, "utf8");
    if (/^PHONE_EMAIL_CLIENT_ID=.*$/m.test(content)) {
      fs.writeFileSync(ENV_PATH, content.replace(/^PHONE_EMAIL_CLIENT_ID=.*$/m, line), "utf8");
    } else {
      fs.writeFileSync(ENV_PATH, `${content.trimEnd()}\n${line}\n`, "utf8");
    }
  } else {
    fs.writeFileSync(ENV_PATH, `PORT=${PORT}\n${line}\nALLOWED_PHONE_HOSTS=${ALLOWED_PHONE_HOSTS.join(",")}\n`, "utf8");
  }
  PHONE_EMAIL_CLIENT_ID = clientId;
}

function upsertVerifiedPhoneUser(verified) {
  const users = readUsers();
  let user = users.find((u) => u.phoneNumber === verified.phoneNumber);
  const now = new Date().toISOString();

  if (user) {
    user.countryCode = verified.countryCode || user.countryCode;
    if (verified.firstName) user.firstName = verified.firstName;
    if (verified.lastName) user.lastName = verified.lastName;
    user.phoneVerified = true;
    user.verifiedAt = now;
    user.authProvider = "phone_email";
  } else {
    user = {
      id: `usr_${crypto.randomBytes(6).toString("hex")}`,
      countryCode: verified.countryCode || "+91",
      phoneNumber: verified.phoneNumber,
      firstName: verified.firstName || "Queueless",
      lastName: verified.lastName || "User",
      mpinHash: null,
      phoneVerified: true,
      authProvider: "phone_email",
      verifiedAt: now,
      createdAt: now,
    };
    users.push(user);
  }

  writeUsers(users);
  return user;
}

// --- API Routes ---

async function handleApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, service: "Queueless", version: "1.0.0" });
  }

  if (req.method === "GET" && pathname === "/api/config") {
    return sendJson(res, 200, {
      appName: "Queueless",
      phoneEmailClientId: PHONE_EMAIL_CLIENT_ID,
      phoneEmailConfigured: Boolean(PHONE_EMAIL_CLIENT_ID),
    });
  }

  if (req.method === "POST" && pathname === "/api/setup/phone-email") {
    if (!isLoopbackRequest(req)) {
      return sendJson(res, 403, { ok: false, error: "Setup endpoint is restricted to localhost." });
    }
    try {
      const body = await readJsonBody(req);
      const clientId = String(body.clientId || "").trim();
      if (!/^[a-zA-Z0-9_-]{6,80}$/.test(clientId)) {
        return sendJson(res, 400, { ok: false, error: "Enter a valid Phone.email Client ID." });
      }
      savePhoneEmailClientIdToEnv(clientId);
      return sendJson(res, 200, { ok: true, phoneEmailClientId: PHONE_EMAIL_CLIENT_ID });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === "GET" && pathname === "/api/auth/session") {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 200, { authenticated: false, user: null });
    return sendJson(res, 200, { authenticated: true, user: sanitizeUser(user) });
  }

  if (req.method === "GET" && pathname === "/api/auth/autofill") {
    if (req.headers["sec-fetch-site"] === "cross-site") {
      return sendJson(res, 403, { authenticated: false, autofill: null });
    }
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 200, { authenticated: false, autofill: null });
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    return sendJson(res, 200, {
      authenticated: true,
      autofill: {
        name: fullName,
        dateOfBirth: user.dob || "",
        mobile: user.phoneNumber || "",
      },
    });
  }

  if (req.method === "POST" && pathname === "/api/auth/logout") {
    const cookies = parseCookies(req);
    const sid = verifySignedSession(cookies[SESSION_COOKIE_NAME]);
    if (sid) {
      const sessions = readSessions();
      delete sessions[sid];
      writeSessions(sessions);
    }
    res.setHeader(
      "Set-Cookie",
      `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
    );
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "POST" && pathname === "/api/auth/verify-phone") {
    try {
      const body = await readJsonBody(req);
      if (!body.user_json_url) {
        return sendJson(res, 400, { ok: false, error: "user_json_url is required." });
      }
      const verified = await fetchUserFromPhoneEmail(body.user_json_url);
      const user = upsertVerifiedPhoneUser(verified);
      createSession(res, user.id);

      return sendJson(res, 200, {
        ok: true,
        user: sanitizeUser(user),
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/auth/login-mpin") {
    try {
      const body = await readJsonBody(req);
      const phoneNumber = normalizePhone(body.phoneNumber);
      const mpin = String(body.mpin || "").trim();

      if (phoneNumber.length !== 10) {
        return sendJson(res, 400, { ok: false, error: "Please enter a valid 10-digit mobile number." });
      }
      if (!/^\d{4,6}$/.test(mpin)) {
        return sendJson(res, 400, { ok: false, error: "MPIN must be 4 to 6 digits." });
      }

      const users = readUsers();
      const user = users.find((u) => u.phoneNumber === phoneNumber);
      if (!user) {
        return sendJson(res, 401, { ok: false, error: "Account not found. Please register first." });
      }
      if (!user.mpinHash) {
        return sendJson(res, 401, {
          ok: false,
          error: "No MPIN set for this number yet. Use Login with OTP, then set an MPIN.",
        });
      }
      if (!verifyMpinHash(mpin, user.mpinHash)) {
        return sendJson(res, 401, { ok: false, error: "Incorrect MPIN." });
      }

      createSession(res, user.id);
      return sendJson(res, 200, { ok: true, user: sanitizeUser(user) });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/auth/register") {
    try {
      const body = await readJsonBody(req);
      let phoneNumber = normalizePhone(body.phoneNumber);
      let countryCode = String(body.countryCode || "+91");
      let firstName = String(body.firstName || "").trim();
      let lastName = String(body.lastName || "").trim();
      const dob = String(body.dob || "").trim();
      const mpin = String(body.mpin || "").trim();
      let phoneVerified = false;

      if (body.user_json_url) {
        const verified = await fetchUserFromPhoneEmail(body.user_json_url);
        phoneNumber = verified.phoneNumber;
        countryCode = verified.countryCode;
        firstName = firstName || verified.firstName;
        lastName = lastName || verified.lastName;
        phoneVerified = true;
      }

      if (phoneNumber.length !== 10) {
        return sendJson(res, 400, { ok: false, error: "Enter a valid 10-digit mobile number." });
      }
      if (!firstName) {
        return sendJson(res, 400, { ok: false, error: "First name is required." });
      }
      if (!body.user_json_url || dob) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(Date.parse(dob)) || new Date(dob) > new Date()) {
          return sendJson(res, 400, { ok: false, error: "Please enter a valid date of birth." });
        }
      }
      if (!/^\d{4,6}$/.test(mpin)) {
        return sendJson(res, 400, { ok: false, error: "Create a 4 to 6 digit numeric MPIN." });
      }

      const users = readUsers();
      const existing = users.find((u) => u.phoneNumber === phoneNumber);
      if (existing && existing.mpinHash) {
        return sendJson(res, 409, { ok: false, error: "Mobile number is already registered. Please log in." });
      }

      const now = new Date().toISOString();
      let user;
      if (existing) {
        existing.firstName = firstName;
        existing.lastName = lastName || existing.lastName;
        if (dob) existing.dob = dob;
        existing.countryCode = countryCode;
        existing.mpinHash = hashMpin(mpin);
        existing.phoneVerified = existing.phoneVerified || phoneVerified;
        existing.verifiedAt = phoneVerified ? now : existing.verifiedAt;
        user = existing;
      } else {
        user = {
          id: `usr_${crypto.randomBytes(6).toString("hex")}`,
          countryCode,
          phoneNumber,
          firstName,
          lastName: lastName || "",
          dob: dob || null,
          mpinHash: hashMpin(mpin),
          phoneVerified,
          authProvider: phoneVerified ? "phone_email" : "mpin",
          verifiedAt: phoneVerified ? now : null,
          createdAt: now,
        };
        users.push(user);
      }

      writeUsers(users);
      createSession(res, user.id);
      return sendJson(res, 201, { ok: true, user: sanitizeUser(user) });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/auth/set-mpin") {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJson(res, 401, { ok: false, error: "Authentication required." });
    }
    try {
      const body = await readJsonBody(req);
      const mpin = String(body.mpin || "").trim();
      if (!/^\d{4,6}$/.test(mpin)) {
        return sendJson(res, 400, { ok: false, error: "MPIN must be 4 to 6 digits." });
      }
      const users = readUsers();
      const target = users.find((u) => u.id === authUser.id);
      if (!target) {
        return sendJson(res, 404, { ok: false, error: "User record not found." });
      }
      target.mpinHash = hashMpin(mpin);
      writeUsers(users);
      return sendJson(res, 200, { ok: true, user: sanitizeUser(target) });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/auth/reset-mpin") {
    try {
      const body = await readJsonBody(req);
      if (!body.user_json_url) {
        return sendJson(res, 400, {
          ok: false,
          error: "Phone OTP verification (user_json_url) is required to reset your MPIN.",
        });
      }
      const verified = await fetchUserFromPhoneEmail(body.user_json_url);
      const newMpin = String(body.newMpin || "").trim();
      if (!/^\d{4,6}$/.test(newMpin)) {
        return sendJson(res, 400, { ok: false, error: "New MPIN must be 4 to 6 digits." });
      }

      const users = readUsers();
      const user = users.find((u) => u.phoneNumber === verified.phoneNumber);
      if (!user) {
        return sendJson(res, 404, { ok: false, error: "No registered account found for this verified phone number." });
      }

      user.mpinHash = hashMpin(newMpin);
      user.phoneVerified = true;
      user.verifiedAt = new Date().toISOString();
      writeUsers(users);
      return sendJson(res, 200, { ok: true, message: "MPIN reset successfully after phone verification." });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/claims") {
    try {
      const body = await readJsonBody(req);
      const insurerCode = typeof body.insurerCode === "string" ? body.insurerCode.trim() : "";
      const policyNo = typeof body.policyNo === "string" ? body.policyNo.trim() : "";
      const amount = typeof body.amount === "number" ? body.amount : Number(body.amount);

      if (!insurerCode || !policyNo) {
        return sendJson(res, 400, { error: "An insurer and a policy number are required." });
      }
      if (!Number.isFinite(amount) || amount <= 0 || amount > 50_000_000) {
        return sendJson(res, 400, { error: "The claimed amount is not valid." });
      }

      const reference = `DSP-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
      return sendJson(res, 202, {
        ok: true,
        demo: true,
        reference,
        dispatchedAt: new Date().toISOString(),
        slaHours: 24,
        message: "Demo dispatch receipt. No insurer received this claim.",
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { ok: false, error: "API route not found" });
}

// --- Static File Server ---

function serveFileFromRoot(res, rootDir, relPath, transformHtml) {
  const resolved = path.resolve(rootDir, relPath);
  if (resolved !== rootDir && !resolved.startsWith(rootDir + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(resolved).toLowerCase();
    const body = transformHtml && ext === ".html" ? transformHtml(content.toString("utf8")) : content;
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(body);
  });
}

function serveStatic(res, pathname) {
  if (pathname === "/health-claims" || pathname === "/health-claims/") {
    return serveFileFromRoot(res, HEALTH_CLAIMS_DIR, "index.html", (html) =>
      html.replace(
        "</body>",
        `<a href="/" style="position:fixed;bottom:16px;right:16px;z-index:9999;background:#222832;color:#fff;padding:10px 16px;border-radius:999px;font-family:Inter,system-ui,sans-serif;font-size:13px;font-weight:600;text-decoration:none;box-shadow:0 8px 20px rgba(0,0,0,.2)">← Back to Queueless</a></body>`
      )
    );
  }

  if (pathname.startsWith("/assets/") || pathname === "/favicon.svg") {
    return serveFileFromRoot(res, HEALTH_CLAIMS_DIR, pathname.replace(/^\/+/, ""));
  }

  const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const segments = relPath.split("/").filter(Boolean);
  const baseName = segments[segments.length - 1] || "";

  // Block hidden files (e.g. .env), data/ store, and server source files
  if (
    segments.some((seg) => seg.startsWith(".")) ||
    segments[0] === "data" ||
    (segments.length === 1 && BLOCKED_STATIC_NAMES.has(baseName))
  ) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }

  return serveFileFromRoot(res, STATIC_ROOT, relPath);
}

// --- Bootstrap ---

ensureStores();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) {
    return handleApi(req, res, url.pathname);
  }
  return serveStatic(res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`Queueless server running at http://localhost:${PORT}`);
});
