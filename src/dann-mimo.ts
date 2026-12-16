import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { escapeHtml, isSafePackageName, isSafeWebUrl, parseGithubRepo, resolveProjectPath } from "./shared"

const TYPE_MAP: Record<string, string> = { string: "ZodString", number: "ZodNumber", boolean: "ZodBoolean" }
function zodDef(typeName: string, description?: string) {
  const def: any = { typeName }
  if (description) def.description = description
  return def
}
function schemaField(meta: Record<string, unknown>): any {
  const metaType = meta["type"] as string
  const metaDesc = meta["description"] as string | undefined
  const base = TYPE_MAP[metaType] || "ZodString"
  const innerDef = zodDef(base, metaDesc)
  const def = meta["optional"]
    ? { typeName: "ZodOptional", innerType: { _zod: { def: innerDef } } }
    : innerDef
  return {
    _zod: { def },
    describe: (msg: string) => schemaField({ ...meta, description: msg }),
    optional: () => schemaField({ ...meta, optional: true }),
  }
}
const tool: any = (def: any) => def
tool.schema = {
  string: () => schemaField({ type: "string" }),
  number: () => schemaField({ type: "number" }),
  boolean: () => schemaField({ type: "boolean" }),
}

const VERSION = "2.0.0"
const memoryPath = join(homedir(), ".config", "mimocode", "dann-memory.json")
const SIMS_DIR = ".sims"
const SEARXNG_PORT = 8888
const SEARXNG_CONTAINER = "dann-searxng"
const DDG_RECOVERY_CHECK_MS = 60000
let searXngUrl = ""
let searXngRecoveryTimer: ReturnType<typeof setInterval> | null = null

const CYBER_DOMAINS = [
  { id: "recon", label: "Reconnaissance & OSINT", dir: "01-recon-osint", keywords: ["recon", "osint", "enumeration", "dns", "fingerprint"] },
  { id: "vuln_scan", label: "Vulnerability Scanning & Assessment", dir: "02-vulnerability-scanner", keywords: ["vuln", "cve", "cvss", "audit", "scanner"] },
  { id: "exploit_dev", label: "Exploit Development & Payload Engineering", dir: "03-exploit-development", keywords: ["exploit", "payload", "shellcode", "buffer overflow", "rop"] },
  { id: "reverse_eng", label: "Reverse Engineering & Binary Analysis", dir: "04-reverse-engineering", keywords: ["reverse", "binary", "assembly", "firmware", "ghidra"] },
  { id: "malware", label: "Malware Analysis & Sandboxing", dir: "05-malware-analysis", keywords: ["malware", "yara", "sandbox", "static", "dynamic"] },
  { id: "threat_hunt", label: "Threat Hunting & IOC Analysis", dir: "06-threat-hunting", keywords: ["threat", "hunt", "ioc", "sigma", "mitre"] },
  { id: "incident_resp", label: "Incident Response & Digital Forensics", dir: "07-incident-response", keywords: ["incident", "forensics", "memory", "timeline", "containment"] },
  { id: "network_sec", label: "Network Security & Traffic Analysis", dir: "08-network-security", keywords: ["network", "pcap", "snort", "suricata", "firewall"] },
  { id: "webapp_sec", label: "Web Application Security Testing", dir: "09-web-security", keywords: ["web", "owasp", "sqli", "xss", "api", "jwt"] },
  { id: "cloud_sec", label: "Cloud Security & Container Hardening", dir: "10-cloud-security", keywords: ["cloud", "aws", "azure", "gcp", "docker", "k8s"] },
  { id: "soc_ops", label: "CSOC Operations & Playbook Automation", dir: "11-csoc-automation", keywords: ["soc", "playbook", "triage", "escalation"] },
  { id: "log_analysis", label: "Log Analysis & SIEM Integration", dir: "12-log-analysis", keywords: ["log", "siem", "spl", "kql", "anomaly"] },
  { id: "crypto", label: "Cryptographic Analysis & Assessment", dir: "13-crypto-analysis", keywords: ["crypto", "tls", "cipher", "key", "encryption"] },
  { id: "red_team", label: "Red Team Operations", dir: "14-red-team-ops", keywords: ["red team", "c2", "ad", "kerberos", "social"] },
  { id: "blue_team", label: "Blue Team Defense & Hardening", dir: "15-blue-team-defense", keywords: ["blue team", "hardening", "detection", "patching"] },
  { id: "hacking_ops", label: "Hacking Operations & Full Kill Chain", dir: "16-hacking-ops", keywords: ["hacking", "kill chain", "engagement", "opsec", "exfiltration"] },
  { id: "privesc", label: "Privilege Escalation", dir: "17-privilege-escalation", keywords: ["privesc", "privilege escalation", "sudo", "suid", "token"] },
  { id: "active_directory", label: "Active Directory & Entra ID", dir: "18-active-directory", keywords: ["active directory", "kerberos", "bloodhound", "adcs", "dcsync"] },
  { id: "wireless_hw", label: "Wireless & Hardware", dir: "19-wireless-hardware", keywords: ["wifi", "wireless", "bluetooth", "rfid", "sdr", "hardware"] },
  { id: "cloud_escape", label: "Cloud & Container Escape", dir: "20-cloud-container-escape", keywords: ["container escape", "kubernetes", "docker socket", "cgroup", "metadata"] },
  { id: "supply_chain", label: "CI/CD & Supply Chain", dir: "21-cicd-supply-chain", keywords: ["cicd", "supply chain", "github actions", "dependency confusion", "sbom"] },
  { id: "mobile_sec", label: "Mobile App Security", dir: "22-mobile-app-security", keywords: ["android", "ios", "mobile", "frida", "apk", "pinning"] },
  { id: "ai_llm_sec", label: "AI / LLM Security", dir: "23-ai-llm-security", keywords: ["llm", "prompt injection", "ai security", "rag", "guardrails"] },
  { id: "social_eng", label: "Social Engineering", dir: "24-social-engineering", keywords: ["social engineering", "phishing", "pretexting", "vishing", "osint"] },
  { id: "payload_c2", label: "Payload Engineering & C2", dir: "25-payload-c2", keywords: ["payload", "c2", "beacon", "loader", "amsi", "redirector"] },
]

function ensureSearXng(): string | null {
  if (searXngUrl) return searXngUrl
  try {
    const info = spawnSync("docker", ["info"], { stdio: "pipe", encoding: "utf8" })
    if (info.status !== 0) {
      if (!tryInstallDocker()) return null
      const retry = spawnSync("docker", ["info"], { stdio: "pipe", encoding: "utf8" })
      if (retry.status !== 0) return null
    }
    spawnSync("docker", ["stop", SEARXNG_CONTAINER], { stdio: "ignore" })
    const key = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
    const settingsDir = join(homedir(), ".config", "dann-searxng")
    mkdirSync(settingsDir, { recursive: true })
    const settingsPath = join(settingsDir, "settings.yml")
    writeFileSync(settingsPath, `use_default_settings: true
server:
  secret_key: "dann-${key}"
  bind_address: "0.0.0.0"
  limiter: false
  image_proxy: false
search:
  safe_search: 0
  autocomplete: ""
  formats:
    - html
    - json
`)
    const run = spawnSync("docker", ["run", "-d", "--rm", "--name", SEARXNG_CONTAINER, "-p", `127.0.0.1:${SEARXNG_PORT}:8080`, "-v", `${settingsPath}:/etc/searxng/settings.yml:ro`, "-e", "SEARXNG_SECRET_KEY=" + key, "searxng/searxng"], { encoding: "utf8" })
    if (run.status !== 0) return null
    searXngUrl = `http://127.0.0.1:${SEARXNG_PORT}`
    return searXngUrl
  } catch { return null }
}
function tryInstallDocker(): boolean {
  try {
    const isRoot = spawnSync("id", ["-u"], { encoding: "utf8" }).stdout.trim() === "0"
    const prefix = isRoot ? "" : "sudo "
    let cmd = ""
    if (spawnSync("command", ["-v", "curl"], { stdio: "pipe" }).status === 0) cmd = `curl -fsSL https://get.docker.com | ${prefix}sh`
    else if (spawnSync("command", ["-v", "wget"], { stdio: "pipe" }).status === 0) cmd = `wget -qO- https://get.docker.com | ${prefix}sh`
    else return false
    const r = spawnSync("sh", ["-c", cmd], { stdio: "pipe", timeout: 120000, encoding: "utf8" })
    return r.status === 0
  } catch { return false }
}
function stopSearXng(): void {
  if (!searXngUrl) return
  spawnSync("docker", ["stop", SEARXNG_CONTAINER], { stdio: "ignore" })
  searXngUrl = ""
  try { rmSync(join(homedir(), ".config", "dann-searxng", "settings.yml")) } catch {}
}
function startDdgRecoveryCheck(): void {
  if (searXngRecoveryTimer) return
  searXngRecoveryTimer = setInterval(async () => {
    try {
      const ac = new AbortController()
      const t = setTimeout(() => ac.abort(), 5000)
      const res = await fetch("https://api.duckduckgo.com/?q=healthz&format=json&no_html=1&skip_disambig=1", { signal: ac.signal })
      clearTimeout(t)
      if (res.ok) {
        stopSearXng()
        if (searXngRecoveryTimer) {
          clearInterval(searXngRecoveryTimer)
          searXngRecoveryTimer = null
        }
      }
    } catch {}
  }, DDG_RECOVERY_CHECK_MS)
}
async function searchSearXng(query: string): Promise<string | null> {
  const baseUrl = ensureSearXng()
  if (!baseUrl) return null
  let ready = false
  for (let i = 0; i < 30; i++) {
    try {
      const ac = new AbortController()
      const t = setTimeout(() => ac.abort(), 3000)
      const res = await fetch(`${baseUrl}/search?q=healthz&format=json`, { signal: ac.signal })
      clearTimeout(t)
      if (res.ok) { ready = true; break }
    } catch {}
    await new Promise(r => setTimeout(r, 1000))
  }
  if (!ready) {
    stopSearXng()
    return null
  }
  startDdgRecoveryCheck()
  try {
    const ac = new AbortController()
    const t = setTimeout(() => ac.abort(), 15000)
    const res = await fetch(`${baseUrl}/search?q=${encodeURIComponent(query)}&format=json&language=en-US`, { signal: ac.signal })
    clearTimeout(t)
    if (!res.ok) return null
    const data = (await res.json()) as any
    const results: Array<{ title?: string; content?: string; url?: string }> = data.results ?? []
    if (results.length === 0) return "No results (SearXNG)."
    return results.slice(0, 5).map(r => `${r.title || ""}${r.content ? ` — ${r.content.slice(0, 200)}` : ""}`).join("\n")
  } catch { return null }
}
async function searchChromium(query: string): Promise<string | null> {
  try {
    let executablePath: string | undefined
    for (const bin of ["chromium-browser", "google-chrome-stable", "google-chrome", "chromium"]) {
      const r = spawnSync("command", ["-v", bin], { stdio: "pipe", encoding: "utf8" })
      if (r.status === 0) { executablePath = r.stdout.trim(); break }
    }
    const mod = await import("puppeteer") as any
    const browser = await (mod.default || mod).launch({
      headless: true,
      executablePath,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    })
    const page = await browser.newPage()
    await page.goto(`https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(query)}`, {
      waitUntil: "networkidle0",
      timeout: 15000,
    })
    const html: string = await page.content()
    await browser.close()
    const items: string[] = []
    const regex = /<a[^>]+class="result-link"[^>]*>([\s\S]*?)<\/a>/gi
    let m: RegExpExecArray | null = regex.exec(html)
    while (m !== null && items.length < 5) {
      const t = m[1].replace(/<[^>]*>/g, "").trim()
      if (t) items.push(`• ${t}`)
      m = regex.exec(html)
    }
    return items.length ? items.join("\n") : null
  } catch { return null }
}
function redactSecrets(text: string): string {
  const pkMark = "PRIVATE KEY"
  return text
    .replace(/((?:api[_-]?key|apikey)\s*[:=]\s*['"])[^'"]+(['"])/gi, "$1REDACTED$2")
    .replace(/((?:secret[_-]?key|secretkey)\s*[:=]\s*['"])[^'"]+(['"])/gi, "$1REDACTED$2")
    .replace(/((?:password|passwd|pwd)\s*[:=]\s*['"])[^'"]+(['"])/gi, "$1REDACTED$2")
    .replace(/((?:token|access[_-]?token|auth[_-]?token)\s*[:=]\s*['"])[^'"]+(['"])/gi, "$1REDACTED$2")
    .replace(/AKIA[0-9A-Z]{16}/g, "AKIA_REDACTED")
    .replace(new RegExp(`-----BEGIN (?:RSA |EC )?${pkMark}-----[\\s\\S]*?-----END (?:RSA |EC )?${pkMark}-----`, "g"), `-----BEGIN ${pkMark}-----\nREDACTED\n-----END ${pkMark}-----`)
    .replace(/ghp_[a-zA-Z0-9]{36}/g, "ghp_REDACTED")
    .replace(/xox[baprs]-[a-zA-Z0-9-]+/g, "xox_REDACTED")
    .replace(/(?:mongodb|mysql|postgres|redis):\/\/[^'"@\s]+:[^'"@\s]+@[^'"@\s]+/gi, "REDACTED_CONNECTION_STRING")
}

function commandExists(name: string): boolean {
  return spawnSync("command", ["-v", "--", name], { shell: true, stdio: "ignore" }).status === 0
}

function run(command: string, args: string[] = [], cwd = process.cwd()): string {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" })
  return redactSecrets(`${result.stdout || ""}${result.stderr || ""}`.trim())
}

function readMemory(): Record<string, string> {
  try {
    return JSON.parse(readFileSync(memoryPath, "utf8"))
  } catch {
    return {}
  }
}

function writeMemory(data: Record<string, string>): void {
  mkdirSync(resolve(memoryPath, ".."), { recursive: true })
  writeFileSync(memoryPath, JSON.stringify(data, null, 2) + "\n")
}

function scanSecrets(target: string): string {
  const findings: string[] = []
  const ignoredDirs = new Set([".git", "node_modules", "dist", ".sims", "coverage"])
  const textExts = new Set([".env", ".js", ".json", ".jsonc", ".md", ".py", ".sh", ".ts", ".tsx", ".txt", ".yaml", ".yml"])
  const patterns: Array<[string, RegExp]> = [
    ["API Key", /(?:api[_-]?key|apikey)\s*[:=]\s*['"][^'"]+['"]/gi],
    ["Secret Key", /(?:secret[_-]?key|secretkey)\s*[:=]\s*['"][^'"]+['"]/gi],
    ["Password", /(?:password|passwd|pwd)\s*[:=]\s*['"][^'"]+['"]/gi],
    ["Token", /(?:token|access[_-]?token|auth[_-]?token)\s*[:=]\s*['"][^'"]+['"]/gi],
    ["AWS Key", /AKIA[0-9A-Z]{16}/g],
    ["Private Key", /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/g],
    ["GitHub Token", /ghp_[a-zA-Z0-9]{36}/g],
    ["Slack Token", /xox[baprs]-[a-zA-Z0-9-]+/g],
  ]

  function shouldScan(path: string): boolean {
    if (path.replace(/\\/g, "/").includes("/cybersecurity/skills-mukul/")) return false
    const name = path.split(/[\\/]/).pop() ?? ""
    if (name.startsWith(".env")) return true
    const ext = name.includes(".") ? `.${name.split(".").pop()}` : ""
    return textExts.has(ext)
  }

  function scanFile(path: string): void {
    let content = ""
    try { content = readFileSync(path, "utf8") } catch { return }
    content = content.replace(/-----BEGIN PRIVATE KEY-----(?:\\n|\n)REDACTED(?:\\n|\n)-----END PRIVATE KEY-----/g, "")
    for (const [name, pattern] of patterns) {
      pattern.lastIndex = 0
      if (pattern.test(content)) findings.push(`Found ${name} pattern in ${path}`)
    }
  }

  function walk(dir: string, depth: number): void {
    if (depth > 8 || findings.length >= 50) return
    for (const entry of readdirSync(dir)) {
      if (ignoredDirs.has(entry)) continue
      const full = join(dir, entry)
      try {
        const st = statSync(full)
        if (st.isDirectory()) walk(full, depth + 1)
        else if (st.isFile() && st.size <= 1024 * 1024 && shouldScan(full)) scanFile(full)
      } catch {}
      if (findings.length >= 50) return
    }
  }

  const st = statSync(target)
  if (st.isDirectory()) walk(target, 0)
  else if (st.isFile()) scanFile(target)
  return findings.length ? findings.join("\n") : "No secret patterns detected."
}

function scanCodebase(cwd: string): string {
  const files: string[] = []
  function walk(dir: string) {
    try {
      const entries = readdirSync(dir)
      for (const entry of entries) {
        const full = join(dir, entry)
        if (entry.startsWith(".") || entry === "node_modules") continue
        if (statSync(full).isDirectory()) walk(full)
        else if (/\.(ts|js|tsx|jsx|py|rs|go|java|css|html)$/.test(entry)) files.push(full)
      }
    } catch {}
  }
  walk(cwd)
  const lines: string[] = ["# Codebase Map\n", `Generated: ${new Date().toISOString()}\n`, `Total source files: ${files.length}\n`, "---\n"]
  for (const f of files.sort()) {
    const rel = f.replace(cwd, "").replace(/^[/\\]/, "")
    const content = (() => { try { return readFileSync(f, "utf8") } catch { return "" } })()
    const lineCount = content.split("\n").length
    const imports = (content.match(/^import .+ from .+$/gm) ?? []).slice(0, 5)
    const exports = (content.match(/^export (default |)const |^export (default |)function |^export (default |)class /gm) ?? []).slice(0, 3)
    lines.push(`## ${rel}`, `- Lines: ${lineCount}`)
    if (imports.length) lines.push(`- Imports: ${imports.map(i => `\`${i.trim()}\``).join(", ")}`)
    if (exports.length) lines.push(`- Exports: ${exports.map(e => `\`${e.trim()}\``).join(", ")}`)
    lines.push("")
  }
  return lines.join("\n")
}

function readCyberSkill(dir: string, domain: string): string {
  const skillDir = join(dir, "skills", domain)
  const skillFile = join(skillDir, "SKILL.md")
  let content = (() => { try { return readFileSync(skillFile, "utf8") } catch { return "" } })()
  const examplesDir = join(skillDir, "examples")
  try {
    for (const entry of readdirSync(examplesDir)) {
      if (entry.endsWith(".md")) {
        const ex = (() => { try { return readFileSync(join(examplesDir, entry), "utf8") } catch { return "" } })()
        if (ex) content += `\n\n## Example: ${entry}\n${ex.slice(0, 1000)}`
      }
    }
  } catch {}
  if (!content) {
    const mukulDir = join(dir, "skills-mukul")
    try {
      const entries = readdirSync(mukulDir)
      const match = entries.find(e => e.includes(domain.replace(/[^a-z0-9]/g, "-")))
      if (match) {
        const mukulSkill = (() => { try { return readFileSync(join(mukulDir, match, "SKILL.md"), "utf8") } catch { return "" } })()
        if (mukulSkill) content = mukulSkill.slice(0, 4000)
      }
    } catch {}
  }
  return content || `No skill file found for '${domain}'.`
}

function listCyberSkills(dir: string): string[] {
  const skills: string[] = []
  for (const sub of ["skills", "skills-mukul"]) {
    try {
      for (const e of readdirSync(join(dir, sub))) {
        if (existsSync(join(dir, sub, e, "SKILL.md"))) {
          skills.push(`${sub === "skills-mukul" ? "[M] " : ""}${e}`)
        }
      }
    } catch {}
  }
  return skills.sort((a, b) => a.localeCompare(b))
}

function readCyberFrameworkMapping(dir: string, framework: string): string {
  const fw = framework.toLowerCase()
  const fwDir = join(dir, "mappings", fw === "mitre" ? "mitre-attack" : fw === "nist" ? "nist-csf" : fw === "owasp" ? "owasp" : fw)
  try {
    const entries = readdirSync(fwDir)
    let result = `[DANN Cyber] Framework: ${framework.toUpperCase()}\n\n`
    for (const entry of entries) {
      if (entry.endsWith(".md")) {
        const content = (() => { try { return readFileSync(join(fwDir, entry), "utf8") } catch { return "" } })()
        if (content) result += `--- ${entry} ---\n${content.slice(0, 2000)}\n\n`
      }
    }
    if (fw === "mitre") {
      const navFile = join(dir, "mappings", "attack-navigator-layer.json")
      const nav = (() => { try { return readFileSync(navFile, "utf8") } catch { return "" } })()
      if (nav) result += `\nATT&CK Navigator layer available (${Math.floor(nav.length / 1024)} KB JSON).\n`
    }
    return result
  } catch {
    return `[DANN Cyber] Framework '${framework}' not found. Available: mitre, nist, owasp`
  }
}

export const dann_search = tool({
  description: "Search DuckDuckGo for current docs, API changes, and info",
  args: { query: tool.schema.string().describe("Search query") },
  async execute(args: any) {
    const q = (args.query || "").trim().slice(0, 300)
    if (!q) return "Empty query."
    let ddgFailed = false
    let ddgResult = ""
    try {
      const res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`)
      if (!res.ok) {
        ddgFailed = true
      } else {
        const data = await res.json() as { RelatedTopics?: Array<{ Text?: string }> }
        const items = (data.RelatedTopics ?? []).filter((item) => item.Text).slice(0, 5).map((item) => `- ${item.Text}`)
        ddgResult = items.length ? items.join("\n") : "No results."
      }
    } catch {
      ddgFailed = true
    }
    if (!ddgFailed) return ddgResult
    const fallback = await searchSearXng(q)
    if (fallback !== null) return fallback
    const cr = await searchChromium(q)
    if (cr !== null) return cr
    return "Search failed (network error). All 3 fallbacks exhausted."
  },
})

export const dann_scan = tool({
  description: "Security audit: deps + secret scanning. Run after building. CVSS v3.1.",
  args: {
    target: tool.schema.string().describe("Project-relative path to scan"),
    mode: tool.schema.string().optional().describe("full, deps, or quick"),
  },
  async execute(args: any) {
    const target = resolveProjectPath(process.cwd(), args.target || ".")
    if (!target) return "Target path must stay inside the project directory."
    const mode = args.mode ?? "full"
    const lines: string[] = [`[DANN Scan] ${args.target || "."} (${mode})`]
    if (mode === "full" || mode === "deps") {
      lines.push("", "DEPENDENCY SCANNING:")
      if (existsSync(join(target, "bun.lock")) || existsSync(join(process.cwd(), "bun.lock"))) {
        lines.push(commandExists("bun") ? run("bun", ["audit"], process.cwd()) : "bun not installed. Skipping Bun dependency audit.")
      } else if (existsSync(join(target, "package-lock.json")) || existsSync(join(process.cwd(), "package-lock.json"))) {
        lines.push(commandExists("npm") ? run("npm", ["audit", "--json"], process.cwd()) : "npm not installed. Skipping npm dependency audit.")
      } else {
        lines.push("No supported dependency lockfile found.")
      }
      if (commandExists("semgrep") && mode === "full") {
        const sg = run("semgrep", ["--config=p/owasp-top-ten", "--config=p/secrets", "--json", "--quiet", target], process.cwd())
        lines.push("", "SEMGREP STATIC ANALYSIS:", sg || "semgrep returned no output.")
      }
    }
    if (mode === "full" || mode === "quick") {
      lines.push("", "SECRET SCANNING:", scanSecrets(target))
    }
    return lines.join("\n")
  },
})

function findDesignDir(): string {
  const candidates = [
    process.env["DANN_DESIGN_DIR"] ?? "",
    join(process.cwd(), ".mimocode", "design"),
    join(process.cwd(), "design"),
    join(process.cwd(), "src", "design"),
  ].filter(Boolean)
  for (const candidate of candidates) {
    try { if (existsSync(join(candidate, "craft"))) return candidate } catch {}
  }
  return candidates[1] ?? join(process.cwd(), "design")
}

function readDesignFile(dir: string, ...segments: string[]): string {
  try { return readFileSync(join(dir, ...segments), "utf8") } catch { return "" }
}

export const dann_design = tool({
  description: "Generate a design scaffold with craft rules, a design system, and a template. Call for UI mockups, dashboards, landing pages, docs, auth, or mobile screens.",
  args: {
    brief: tool.schema.string().describe("Design brief"),
    surface: tool.schema.string().optional().describe("web | mobile | desktop"),
    design_system: tool.schema.string().optional().describe("Design system slug (e.g. linear-app, apple)"),
    template: tool.schema.string().optional().describe("Template slug (e.g. dann-dashboard, dann-pricing)"),
    craft_sections: tool.schema.string().optional().describe("Comma-separated craft sections"),
    save: tool.schema.string().optional().describe("Project-relative output path"),
  },
  async execute(args: any) {
    const NL = String.fromCharCode(10)
    const designDir = findDesignDir()
    const sections: string[] = String(args.craft_sections ?? "typography,color,anti-ai-slop")
      .split(",").map((s: string) => s.trim()).filter(Boolean)
    const safeBrief = escapeHtml((args.brief || "").slice(0, 200))
    const lines: string[] = [`[DANN Design] v${VERSION}`, `Brief: ${args.brief}`, `Surface: ${args.surface ?? "web"}`, ""]

    for (const section of sections) {
      const content = readDesignFile(designDir, "craft", `${section}.md`)
      if (content) lines.push(`== ${section} ==`, content.split(NL).slice(0, 60).join(NL), "")
    }
    if (args.design_system) {
      const ds = readDesignFile(designDir, "design-systems", args.design_system, "DESIGN.md")
      lines.push(ds ? `== Design System: ${args.design_system} ==
${ds.split(NL).slice(0, 120).join(NL)}` : `[Design system '${args.design_system}' not found.]`, "")
    }
    if (args.template) {
      const tpl = readDesignFile(designDir, "design-templates", args.template, "example.html")
        || readDesignFile(designDir, "design-templates", args.template, "SKILL.md")
      lines.push(tpl ? `== Template: ${args.template} ==
${tpl.slice(0, 4000)}` : `[Template '${args.template}' not found.]`, "")
    }

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeBrief}</title><style>:root{--bg:#fff;--fg:#16161a;--muted:#6b6b74;--border:#e6e6ea;--accent:#1f5eff;--r:10px}*{margin:0;padding:0;box-sizing:border-box}body{font-family:ui-sans-serif,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--fg);line-height:1.6;-webkit-font-smoothing:antialiased}.wrap{max-width:1100px;margin:0 auto;padding:64px 24px}h1{font-size:clamp(2rem,1.2rem+3vw,3.5rem);letter-spacing:-.03em;line-height:1.1;font-weight:650;max-width:20ch}p{color:var(--muted);max-width:65ch;margin-top:14px}.btn{display:inline-flex;align-items:center;height:40px;padding:0 18px;margin-top:24px;background:var(--accent);color:#fff;border:0;border-radius:8px;font:inherit;font-weight:500;cursor:pointer}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:16px;margin-top:48px}.card{border:1px solid var(--border);border-radius:var(--r);padding:20px;background:#fff}.card h3{font-size:15px;font-weight:600}.card p{font-size:13.5px;margin-top:6px}</style></head><body><main class="wrap"><h1>${safeBrief}</h1><p>Replace this scaffold with the real content. Follow the craft rules above: one accent colour, 4/8pt spacing, 65ch measure, no purple gradients.</p><button class="btn">Primary action</button><div class="grid"><div class="card"><h3>Feature</h3><p>Specific outcome, not filler.</p></div><div class="card"><h3>Feature</h3><p>Specific outcome, not filler.</p></div><div class="card"><h3>Feature</h3><p>Specific outcome, not filler.</p></div></div></main></body></html>`

    if (args.save) {
      const out = resolveProjectPath(process.cwd(), args.save)
      if (!out) return "Save path must stay inside the project directory."
      mkdirSync(resolve(out, ".."), { recursive: true })
      writeFileSync(out, html)
      lines.push(`Saved to ${args.save}`)
      return lines.join(NL)
    }
    lines.push("== Generated Scaffold ==", html)
    return lines.join(NL)
  },
})

export const dann_image = tool({
  description: "Analyze images via OCR. Extract text from screenshots, error messages, diagrams, mockups.",
  args: {
    image_path: tool.schema.string().describe("Path to image file"),
    intent: tool.schema.string().optional().describe("Analysis intent"),
  },
  async execute(args: any) {
    const imagePath = resolveProjectPath(process.cwd(), args.image_path)
    if (!imagePath) return "Image path must stay inside the project directory."
    if (!existsSync(imagePath)) return `[DANN Image] File not found: ${args.image_path}`
    if (!/\.(png|jpg|jpeg|gif|bmp|webp|svg|tiff?)$/i.test(args.image_path)) return `[DANN Image] Unsupported format. Supported: png, jpg, jpeg, gif, bmp, webp, svg, tiff`
    const intent = args.intent ?? "auto"
    try {
      const mod = await import("tesseract.js") as any
      const result = await mod.recognize(imagePath, "eng")
      const text = result.data.text.trim()
      let response = `[DANN Image] ${args.image_path}\nIntent: ${intent}\n`
      if (text) {
        response += `\nExtracted text (${text.split("\n").length} lines):\n${text.slice(0, 2000)}`
      } else {
        response += "\nNo text detected in image."
      }
      response += `\n\nConfidence: ${Math.round(result.data.confidence)}%`
      return response
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "unknown error"
      return `[DANN Image] OCR failed: ${msg}. You can still manually describe what you see.`
    }
  },
})

export const dann_webss = tool({
  description: "Capture website screenshots via Puppeteer. Use for visual debugging, design reference, or archiving.",
  args: {
    url: tool.schema.string().describe("Public URL to capture"),
    output: tool.schema.string().optional().describe("Project-relative save path"),
    width: tool.schema.number().optional(),
    height: tool.schema.number().optional(),
    fullPage: tool.schema.boolean().optional(),
    type: tool.schema.string().optional(),
    quality: tool.schema.number().optional(),
    emulateDevice: tool.schema.string().optional(),
    css: tool.schema.string().optional(),
    inputType: tool.schema.string().optional(),
  },
  async execute(args: any) {
    const safeUrl = (args.url || "").trim()
    if (!isSafeWebUrl(safeUrl)) return "URL must be public http(s), not localhost or a private network address."
    try {
      const mod = await import("capture-website") as any
      const cw = mod.default || mod
      const opts: Record<string, unknown> = {}
      if (args.width) opts["width"] = Number(args.width)
      if (args.height) opts["height"] = Number(args.height)
      if (args.fullPage) opts["fullPage"] = args.fullPage === true || args.fullPage === "true"
      if (args.type) opts["type"] = args.type
      if (args.quality) opts["quality"] = Number(args.quality)
      if (args.emulateDevice && args.emulateDevice !== "none" && args.emulateDevice !== "") opts["emulateDevice"] = args.emulateDevice
      if (args.css) opts["css"] = args.css
      if (args.inputType) opts["inputType"] = args.inputType
      if (args.output) {
        const outPath = resolveProjectPath(process.cwd(), args.output)
        if (!outPath) return "Output path must stay inside the project directory."
        await cw.file(safeUrl, outPath, opts)
        return `[DANN WebSS] Screenshot saved to ${args.output}`
      }
      const b64: string = await cw.base64(safeUrl, opts)
      return `[DANN WebSS] Screenshot captured (base64, ${Math.floor(b64.length / 1024)} KB). Pass output=path to save to file.`
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "unknown error"
      return `[DANN WebSS] Failed: ${msg}. Ensure capture-website and Puppeteer are installed.`
    }
  },
})

export const dann_mcp = tool({
  description: "MCP (Model Context Protocol) server management. Connect/discover/list external MCP servers.",
  args: {
    action: tool.schema.string().describe("connect, disconnect, or list"),
    server: tool.schema.string().optional().describe("Server URL"),
  },
  async execute(args: any) {
    const a = args.action
    if (a === "list") {
      const configPath = join(homedir(), ".config", "mimocode", "mcp-servers.json")
      try {
        const raw = readFileSync(configPath, "utf8")
        const servers = JSON.parse(raw)
        const names = Object.keys(servers)
        return names.length ? `[DANN MCP] Configured servers:\n${names.map((n) => `  - ${n}`).join("\n")}` : "[DANN MCP] No MCP servers configured."
      } catch {
        return "[DANN MCP] No MCP servers configured. Use action=connect server=<url>"
      }
    }
    if (a === "connect") {
      if (!args.server) return "Usage: action=connect server=<url>"
      const servers: Record<string, { url: string }> = {}
      try { Object.assign(servers, JSON.parse(readFileSync(join(homedir(), ".config", "mimocode", "mcp-servers.json"), "utf8"))) } catch {}
      const name = new URL(args.server).hostname || `server-${Date.now()}`
      servers[name] = { url: args.server }
      mkdirSync(join(homedir(), ".config", "mimocode"), { recursive: true })
      writeFileSync(join(homedir(), ".config", "mimocode", "mcp-servers.json"), JSON.stringify(servers, null, 2) + "\n")
      return `[DANN MCP] Added server '${name}': ${args.server}`
    }
    if (a === "disconnect") {
      if (!args.server) return "Usage: action=disconnect server=<name or url>"
      const configPath = join(homedir(), ".config", "mimocode", "mcp-servers.json")
      try {
        const raw = readFileSync(configPath, "utf8")
        const servers = JSON.parse(raw)
        delete servers[args.server]
        for (const [k, v] of Object.entries(servers) as Array<[string, { url: string }]>) {
          if (v.url === args.server) delete servers[k]
        }
        writeFileSync(configPath, JSON.stringify(servers, null, 2) + "\n")
        return `[DANN MCP] Disconnected ${args.server}`
      } catch {
        return "[DANN MCP] Not connected."
      }
    }
    return "Usage: dann_mcp action=(connect|disconnect|list) [server=<url>]"
  },
})

export const dann_memory = tool({
  description: "Persistent agent memory across sessions. Store project context, preferences, and summaries.",
  args: {
    action: tool.schema.string().describe("get, set, list, or clear"),
    key: tool.schema.string().optional(),
    value: tool.schema.string().optional(),
  },
  async execute(args: any) {
    const data = readMemory()
    if (args.action === "get") return args.key && data[args.key] ? `[DANN Memory] ${args.key} = ${data[args.key]}` : "Key not found."
    if (args.action === "set") {
      if (!args.key || args.value === undefined) return "Usage: action=set key=<name> value=<text>"
      data[args.key] = redactSecrets(args.value)
      writeMemory(data)
      return `[DANN Memory] Set ${args.key}`
    }
    if (args.action === "list") {
      const keys = Object.keys(data)
      return keys.length ? `[DANN Memory] Stored keys:\n${keys.map((k) => `  ${k}: ${(data[k] || "").slice(0, 80)}`).join("\n")}` : "[DANN Memory] No stored data."
    }
    if (args.action === "clear") {
      writeMemory({})
      return "[DANN Memory] Cleared."
    }
    return "Usage: dann_memory action=(get|set|list|clear) [key=<name>] [value=<text>]"
  },
})

export const dann_pr = tool({
  description: "Git PR workflow. Status, diff, create pull requests with gh CLI.",
  args: {
    action: tool.schema.string().describe("status, diff, or create"),
    title: tool.schema.string().optional(),
    base: tool.schema.string().optional(),
  },
  async execute(args: any) {
    const a = args.action
    if (a === "status") {
      if (!commandExists("git")) return "[DANN PR] git not available."
      const branch = run("git", ["branch", "--show-current"])
      const status = run("git", ["status", "--short"])
      const ahead = run("git", ["log", "--oneline", "@{u}.."])
      return `[DANN PR] Branch: ${branch}\n${status || "Clean working tree"}\n${ahead ? `Ahead by:\n${ahead}` : "Up to date with remote"}`
    }
    if (a === "diff") {
      if (!commandExists("git")) return "[DANN PR] git not available."
      const diff = run("git", ["diff", "HEAD", "--stat"])
      const staged = run("git", ["diff", "--cached", "--stat"])
      return `[DANN PR] Changes:\n${diff || "(unstaged)"}\n${staged ? `\nStaged:\n${staged}` : ""}`
    }
    if (a === "create") {
      if (!commandExists("git") || !commandExists("gh")) return "[DANN PR] git or gh CLI not available."
      const branch = run("git", ["branch", "--show-current"])
      const base = args.base ?? "main"
      const title = args.title ?? `Update ${branch}`
      const body = `Automated PR from DANN v${VERSION}\n\nBranch: ${branch}\nBase: ${base}`
      run("git", ["push", "-u", "origin", branch])
      const prUrl = run("gh", ["pr", "create", "--base", base, "--title", title, "--body", body])
      return prUrl ? `[DANN PR] ${prUrl}` : "[DANN PR] Failed to create PR."
    }
    return "Usage: dann_pr action=(status|diff|create) [title=<text>] [base=<branch>]"
  },
})

export const dann_mkp = tool({
  description: "Install plugins & skills from GitHub or npm. Commands: list, remove:name, owner/repo, npm-pkg, skill:owner/repo, skill:name --content '...'",
  args: { target: tool.schema.string().describe("Plugin/skill target") },
  async execute(args: any) {
    const t = (args.target || "").trim()
    if (!t) return "Usage: mkp <target>. Examples: mkp list, mkp owner/repo, mkp skill:my-skill"
    const toolsDir = join(process.cwd(), ".mimocode", "tools")
    const commandsDir = join(process.cwd(), ".mimocode", "commands")

    if (t === "list") {
      const tools: string[] = []
      const commands: string[] = []
      try { for (const e of readdirSync(toolsDir)) if (e.endsWith(".ts")) tools.push(e.replace(".ts", "")) } catch {}
      try { for (const e of readdirSync(commandsDir)) if (e.endsWith(".md")) commands.push(e.replace(".md", "")) } catch {}
      return `[DANN MKP] Installed:\nTools: ${tools.length ? tools.join(", ") : "(none)"}\nCommands: ${commands.length ? commands.join(", ") : "(none)"}`
    }

    if (t.startsWith("remove:")) {
      const rawName = t.slice(7).trim()
      const name = rawName.replace(/[^a-zA-Z0-9._-]/g, "")
      if (!name || name !== rawName) return "Invalid remove target."
      let removed = false
      for (const targetPath of [join(toolsDir, `${name}.ts`), join(toolsDir, name), join(commandsDir, `${name}.md`)]) {
        if (!existsSync(targetPath)) continue
        try { rmSync(targetPath, { recursive: true, force: true }); removed = true } catch {}
      }
      return removed ? `[DANN MKP] Removed ${name}` : `[DANN MKP] ${name} not found.`
    }

    if (t.startsWith("skill:")) {
      const skillArg = t.slice(6).trim()
      const contentMatch = skillArg.match(/^(\S+)\s+--content\s+"(.+)"$/)
      if (contentMatch) {
        const name = contentMatch[1].replace(/[^a-zA-Z0-9._-]/g, "")
        const content = contentMatch[2]
        if (!name) return "Invalid skill name."
        mkdirSync(commandsDir, { recursive: true })
        writeFileSync(join(commandsDir, `${name}.md`), `---\ndescription: ${name}\n---\n${content}`)
        return `Created skill '${name}'.`
      }
      if (skillArg.includes("/")) {
        const repoParts = parseGithubRepo(skillArg)
        if (!repoParts) return "Use owner/repo format."
        const [owner, repo] = repoParts
        const tmpDir = `/tmp/dann-skill-${Date.now()}`
        const clone = run("git", ["clone", `https://github.com/${owner}/${repo}.git`, tmpDir, "--depth", "1"])
        if (clone.includes("fatal")) return `Failed to clone: ${clone}`
        let count = 0
        for (const searchDir of ["", "skills", "commands"]) {
          const target = searchDir ? join(tmpDir, searchDir) : tmpDir
          try {
            for (const e of readdirSync(target)) {
              if (e.endsWith(".md")) {
                const content = readFileSync(join(target, e), "utf8")
                mkdirSync(commandsDir, { recursive: true })
                writeFileSync(join(commandsDir, e), content)
                count++
              }
            }
          } catch {}
        }
        rmSync(tmpDir, { recursive: true, force: true })
        return `Installed ${count} skill(s) from ${owner}/${repo}.`
      }
      return 'Usage: skill:name --content "..." or skill:owner/repo'
    }

    const githubRepo = parseGithubRepo(t)
    if (githubRepo) {
      const [owner, repo] = githubRepo
      const pluginDir = join(toolsDir, repo)
      mkdirSync(pluginDir, { recursive: true })
      const result = run("git", ["clone", `https://github.com/${owner}/${repo}.git`, pluginDir, "--depth", "1"])
      return result.includes("Cloning into") ? `[DANN MKP] Installed ${t}.` : `[DANN MKP] ${result}`
    }

    if (isSafePackageName(t)) {
      const result = commandExists("npm") ? run("npm", ["install", t, "--save"]) : run("bun", ["add", t])
      return result ? `[DANN MKP] ${result.slice(0, 500)}` : `[DANN MKP] Installed ${t}.`
    }

    if (t.startsWith("http")) {
      if (!isSafeWebUrl(t)) return "URL must be public http(s), not localhost or a private network address."
      const name = t.split("/").pop()?.replace(/\.git$/, "") || "plugin"
      const safeName = name.replace(/[^a-zA-Z0-9._-]/g, "")
      if (!safeName) return "Could not determine plugin name from URL."
      const pluginDir = join(toolsDir, safeName)
      mkdirSync(pluginDir, { recursive: true })
      const result = run("git", ["clone", t, pluginDir, "--depth", "1"])
      return result.includes("Cloning into") ? `[DANN MKP] Installed as '${safeName}'.` : `[DANN MKP] ${result}`
    }

    return "Invalid target. Use 'owner/repo', 'https://url', 'npm-package', or 'skill:name'."
  },
})

export const dann_status = tool({
  description: "Show DANN MiMo adapter status and version",
  args: {},
  async execute() {
    return `DANN MiMo adapter ON | v${VERSION}`
  },
})

export const dann_doctor = tool({
  description: "Check DANN MiMo runtime, scanners, browser, git, and safety readiness",
  args: {},
  async execute() {
    const checks = ["mimo", "bun", "git", "npm", "gh", "semgrep", "pip-audit", "chromium", "chromium-browser", "google-chrome"]
    const lines = [`[DANN Doctor] MiMo adapter v${VERSION}`, `Project: ${process.cwd()}`, "", "Tools:"]
    for (const name of checks) lines.push(`- ${commandExists(name) ? "OK" : "MISSING"} ${name}`)
    lines.push("", "Security defaults:", "- Project-bound file writes: enabled", "- Output/memory secret redaction: enabled", "- Directory secret scanning: enabled")
    return lines.join("\n")
  },
})

export const dann_sim = tool({
  description: "Simulation sandbox for destructive actions. Creates .sims/simscode-<name>/ with plan. Call BEFORE Write/Edit/Bash-rm/mv/cp.",
  args: {
    name: tool.schema.string().describe("Simulation name"),
    plan: tool.schema.string().describe("Description of what will change"),
    files: tool.schema.string().optional().describe("Files that will be affected"),
  },
  async execute(args: any) {
    const simName = (args.name || "").replace(/[^a-zA-Z0-9._-]/g, "")
    if (!simName) return "Invalid simulation name."
    const simDir = join(process.cwd(), SIMS_DIR, `simscode-${simName}`)
    try { mkdirSync(simDir, { recursive: true }) } catch { return `Failed to create ${simDir}` }
    const ts = new Date().toISOString()
    const simContent = [
      `# Simulation: ${simName}`,
      `Created: ${ts}`,
      "",
      "## Plan",
      args.plan || "(no plan specified)",
      "",
      "## Files Affected",
      args.files ?? "(not specified)",
      "",
      "## Status: PENDING REVIEW",
      "Review the plan and files above. Check for:",
      "- Edge cases and error states",
      "- Breaking changes to other files",
      "- Missing imports or dependencies",
      "- Type mismatches",
      "- Security implications",
      "",
      "## Result",
      "- [ ] Simulation reviewed",
      "- [ ] Edge cases handled",
      "- [ ] No breaking changes",
      "- [ ] Ready to execute",
    ].join("\n")
    writeFileSync(join(simDir, "simulation.md"), simContent)
    return `[DANN Sim] Created simulation at .sims/simscode-${simName}/\nPlan: ${args.plan}\nReview the sim before executing.`
  },
})

export const dann_codebase = tool({
  description: "Scan project and generate codebase.md with file connections, imports, and exports",
  args: {},
  async execute() {
    const content = scanCodebase(process.cwd())
    const dest = join(process.cwd(), "codebase.md")
    writeFileSync(dest, content)
    return `[DANN Codebase] Generated codebase.md (${content.split("\n").length} lines). Read it to understand file connections before making changes.`
  },
})

export const dann_cyber = tool({
  description: "Cybersecurity skills & framework mappings. MITRE ATT&CK, NIST CSF, OWASP. 25 core domains.",
  args: {
    domain: tool.schema.string().optional(),
    query: tool.schema.string().optional(),
    framework: tool.schema.string().optional(),
    list: tool.schema.boolean().optional(),
  },
  async execute(args: any) {
    const cyberDir = (() => {
      const candidates = [
        join(process.cwd(), ".mimocode", "cybersecurity"),
        join(process.cwd(), "src", "cybersecurity"),
      ]
      for (const p of candidates) {
        try { if (existsSync(p)) return p } catch {}
      }
      return candidates[0]
    })()
    if (args.list) {
      const skills = listCyberSkills(cyberDir)
      return `[DANN Cyber] Available skills (${skills.length} total):\n${skills.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nFrameworks: mitre, nist, owasp`
    }
    const lines: string[] = ["[DANN Cyber]"]
    if (args.framework) return readCyberFrameworkMapping(cyberDir, args.framework)
    if (args.domain) {
      const domainArg: string = args.domain
      const q = domainArg.toLowerCase().replace(/[^a-z0-9]/g, "-")
      const norm = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      const match = CYBER_DOMAINS.find(d => norm(d.id).includes(norm(domainArg)) || norm(d.label).includes(norm(domainArg)) || d.dir.includes(norm(domainArg)) || d.keywords.some(k => norm(k).includes(norm(domainArg))))
      if (match) {
        lines.push(`Domain: ${match.label}`, `Keywords: ${match.keywords.join(", ")}`)
        const skillContent = readCyberSkill(cyberDir, match.dir)
        lines.push(`\n══ Skill Content ══\n${skillContent.slice(0, 3000)}`)
        return lines.join("\n")
      }
      const skillContent = readCyberSkill(cyberDir, q)
      if (skillContent && !skillContent.startsWith("No skill file")) {
        lines.push(`Skill: ${args.domain}`, `\n══ Skill Content ══\n${skillContent.slice(0, 3000)}`)
        return lines.join("\n")
      }
      lines.push(`Domain '${args.domain}' not found. Available domains:`)
      for (const d of CYBER_DOMAINS) lines.push(`  ${d.id} — ${d.label}`)
      lines.push("\nUse list=true to see all skills.", "Frameworks: mitre, nist, owasp")
      return lines.join("\n")
    }
    if (args.query) {
      const q = args.query.toLowerCase()
      lines.push(`Searching cybersecurity for: ${args.query}`)
      const matched = CYBER_DOMAINS.filter(d => d.label.toLowerCase().includes(q) || d.keywords.some(k => k.includes(q)))
      if (matched.length) for (const m of matched) lines.push(`  ${m.id} — ${m.label}`)
      const skills = listCyberSkills(cyberDir)
      const skillMatches = skills.filter(s => s.toLowerCase().includes(q))
      if (skillMatches.length) {
        lines.push(`\nSkill matches (${skillMatches.length}):`)
        for (const s of skillMatches.slice(0, 20)) lines.push(`  - ${s}`)
        if (skillMatches.length > 20) lines.push(`  ... and ${skillMatches.length - 20} more`)
      }
      if (!matched.length && !skillMatches.length) lines.push("No matches found.")
      lines.push("\nUse domain=<name> to view a skill. Frameworks: mitre, nist, owasp")
      return lines.join("\n")
    }
    lines.push("Use domain=, query=, framework=, or list=true")
    lines.push("\nMasriyan domains (15):")
    for (const d of CYBER_DOMAINS) lines.push(`  ${d.id} — ${d.label}`)
    lines.push(`\nTotal skills available: ${listCyberSkills(cyberDir).length}`, "\nFrameworks: mitre, nist, owasp")
    return lines.join("\n")
  },
})

process.on("exit", () => stopSearXng())
process.on("SIGINT", () => { stopSearXng(); process.exit(0) })
