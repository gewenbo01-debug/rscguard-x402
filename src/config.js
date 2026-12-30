export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/rscguard-x402";
export const SERVICE_NAME = "RscGuard x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://rscguard.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/rscguard-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/rscguard-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/rscguard-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payapi.network";

export const RSCGUARD_SIGNING_SECRET =
  process.env.RSCGUARD_SIGNING_SECRET || "rscguard-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditUsd: 0.002,
  auditAtomic: "2000",
  hardenUsd: 0.003,
  hardenAtomic: "3000",
  tcoUsd: 0.002,
  tcoAtomic: "2000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "audit", scenario: "vulnerable_server_action", label: "Unauth Server Action + Raw ORM Prop Leak (BLOCK)" },
  { mode: "harden", scenario: "vulnerable_server_action", label: "Synthesize withServerAuth + DTO + server-only Patch" },
  { mode: "audit", scenario: "rsc_flight_and_env_leak", label: "NEXT_PUBLIC Secret + Missing server-only + Cookie Gap (BLOCK)" },
  { mode: "audit", scenario: "next_config_and_ssrf_trap", label: "next.config Wildcard + Middleware Bypass + SSRF (BLOCK)" },
  { mode: "audit", scenario: "hardened_rsc_module", label: "Hardened Server Action + DTO Allowlist (PASS)" },
  { mode: "tco", scenario: "rsc_tco_roi", label: "Snyk Code / Aikido ($40-$99/seat/mo) vs RscGuard Savings" },
];

export const RSCGUARD_GUIDES = [
  {
    slug: "nextjs-server-actions-auth-firewall-vs-snyk-aikido",
    title: "RscGuard vs Snyk Code & Aikido ($40-$99/seat/mo): Next.js Server Actions Firewall",
    description:
      "Compare per-seat cloud SAST suites against sub-5ms offline Next.js App Router, React Server Components & Server Actions security auditing.",
    summary:
      "Cloud SAST platforms charge $40-$99 per developer seat every month and still miss framework-specific Next.js pitfalls like unauthenticated 'use server' actions, serialized RSC __next_f flight leaks, and swallowed NEXT_REDIRECT exceptions. RscGuard inspects App Router code locally in under 5ms and emits drop-in auth and DTO hardening wrappers.",
    competitor: "Snyk Code / Aikido Security ($40-$99/seat/mo)",
    competitorRule:
      "Choose Snyk Code or Aikido if your organization needs centralized Jira SLA tracking, SOC2 multi-repo dashboards, and container CVE management; choose RscGuard whenever Next.js teams want zero-latency local CLI, CI pull-request gates, and MCP pre-commit checks tuned specifically for App Router and React Server Components.",
    pitfalls: [
      "Every exported function inside a 'use server' file becomes a callable public HTTP POST endpoint even if the UI button is hidden behind client conditional rendering.",
      "Passing a full prisma.user.findUnique() object to a 'use client' component serializes passwordHash, resetToken, and stripeCustomerId into HTML script tags.",
      "Calling redirect('/login') inside a try/catch block catches Next.js's internal NEXT_REDIRECT control error and silently turns an auth gate into a 500 error.",
    ],
    rows: [
      ["Per-Seat SaaS Cost", "$0/mo self-hosted ($19 MIT kit or $0.002/call)", "$40-$99/developer/month recurring subscription"],
      ["RSC Flight Leak Detection", "Flags ORM records passed to 'use client' props (RSC-02)", "Generic taint rules blind to __next_f serialization"],
      ["Server Action Auth Guard", "Catches unguarded mutations & emits withServerAuth()", "Manual custom Semgrep rule authoring required"],
      ["Offline Air-Gapped Speed", "<5ms pure Node CLI & stdio MCP, zero source upload", "Uploads source snapshots to external SaaS cloud"],
    ],
    faqs: [
      {
        q: "Why are React Server Components prone to silent data leaks?",
        a: "When a Server Component passes an ORM entity to a 'use client' component, React serializes every enumerable property into the RSC flight payload inside the page HTML. Even if the client component only reads user.name, fields like passwordHash, apiKey, or internal flags ship to the browser.",
      },
      {
        q: "Does RscGuard require running a Next.js build or database?",
        a: "No. RscGuard performs deterministic static scanning across .ts, .tsx, .js, .jsx, .mjs, .env, and next.config files in under 5ms without booting Next.js or connecting to Postgres.",
      },
      {
        q: "How does RscGuard work inside Claude Code, Cursor, and GitHub Actions?",
        a: "Run npx -y github:gewenbo01-debug/rscguard-x402 --scan-dir ./src in CI, attach --stdio as a local MCP server, or call https://rscguard.psyverse.fun/mcp over Streamable HTTP.",
      },
      {
        q: "What is included in the $19 RscGuard MIT kit vs the $0.002 Base USDC API?",
        a: "The $0.002 Base USDC x402 API audits snippets remotely via pay-per-call, while the $19 one-time MIT kit gives your team all 8 self-hosted files including with-server-auth.ts, safe-dto.ts, and ci-rsc-gate.mjs with zero recurring seat fees.",
      },
      {
        q: "Can RscGuard replace Snyk Code or Aikido for small Next.js teams?",
        a: "For Next.js App Router, RSC flight leaks, and Server Action authorization, RscGuard catches framework pitfalls SAST tools miss at $0/mo recurring cost; larger orgs needing multi-language container CVEs can keep Snyk for compliance.",
      },
    ],
  },
  {
    slug: "prevent-react-server-component-flight-payload-leaks",
    title: "Prevent __next_f RSC Flight Payload Leaks Between Server and Client Components",
    description:
      "Stop leaking passwordHash, session tokens, and private tenant columns when passing Prisma, Drizzle, or Supabase objects into 'use client' props.",
    summary:
      "Across AI-generated Next.js repositories, passing raw database rows directly into Client Components is the fastest way to expose private user fields in browser DevTools. RscGuard's RSC-02 and RSC-04 rules detect cross-boundary ORM serialization and missing 'server-only' imports before deployment.",
    competitor: "Manual PR Review & ESLint Generic Rules",
    competitorRule:
      "Choose manual architecture reviews for custom domain authorization graphs; pair them with RscGuard's deterministic boundary checks so AI coding agents never accidentally pass raw database models or import server database clients into client bundles.",
    pitfalls: [
      "Spreading {...user} or passing user={dbUser} into a 'use client' component exposes every column returned by SELECT * or Prisma findUnique.",
      "Importing lib/db.ts or lib/stripe.ts without import 'server-only' lets a single 'use client' component pull server helpers into client webpack chunks.",
      "Assuming TypeScript interfaces strip runtime fields at serialization time — TypeScript types vanish at build time while JS object properties serialize over the wire.",
    ],
    rows: [
      ["Boundary Leak Audit", "Detects ORM query + JSX prop & spread leaks (RSC-02)", "TypeScript interfaces do not strip runtime object keys"],
      ["Privilege Module Isolation", "Enforces import 'server-only' on DB/admin files (RSC-04)", "Bundler only fails if Node fs/net happens to be imported"],
      ["Automated DTO Synthesis", "Emits explicit pickPublicDto() allowlist mapper", "Engineers manually rewrite destructuring per route"],
      ["Verification Cost", "<5ms local CLI or $0.002 Base USDC API call", "Hours of incident triage after public leak disclosure"],
    ],
    faqs: [
      {
        q: "Does TypeScript Pick<User, 'id' | 'name'> prevent RSC payload leaks?",
        a: "No. TypeScript types are erased at compile time. If the underlying runtime object fetched by Prisma or Drizzle still holds email, phone, or passwordHash, React serializes all runtime keys to the client.",
      },
      {
        q: "What is the fastest fix for RSC flight payload leaks?",
        a: "Use Prisma select / Drizzle explicit column lists, add import 'server-only' at the top of database modules, and pass objects through an explicit DTO mapper like pickPublicUserDto(user).",
      },
      {
        q: "How does RscGuard verify 'server-only' coverage across a repo?",
        a: "Running --scan-dir inspects files referencing prisma, drizzle, SUPABASE_SERVICE_ROLE_KEY, or Stripe secret keys and flags any file lacking an explicit server-only import.",
      },
      {
        q: "Does React Taint API (experimental_taintObjectReference) eliminate the need for DTOs?",
        a: "React's taint API helps catch accidental object forwarding at runtime in supported versions, but explicit Prisma select queries and pickPublicUserDto() mappers enforce least-privilege schemas deterministically before build or runtime.",
      },
      {
        q: "How do I generate a hardened DTO wrapper for an existing Prisma model?",
        a: "Call POST /api/rsc/harden or run npx -y github:gewenbo01-debug/rscguard-x402 --harden --sample to emit copy-pasteable pickPublicUserDto() and withServerAuth() wrappers.",
      },
    ],
  },
  {
    slug: "cve-2025-29927-nextjs-middleware-auth-bypass-checklist",
    title: "Next.js Middleware Auth Bypass (CVE-2025-29927) & Defense-in-Depth Checklist",
    description:
      "Audit middleware.ts matcher blind spots, x-middleware-subrequest trust, and Server Actions lacking in-handler session verification.",
    summary:
      "Relying exclusively on middleware.ts to guard dashboard routes or API handlers creates catastrophic single-point-of-failure auth bypasses. RscGuard checks RSC-01 and RSC-05 to ensure every Server Action and Route Handler verifies caller identity directly near the database query.",
    competitor: "Cloud WAF Rules Only (Cloudflare / Vercel Firewall)",
    competitorRule:
      "Keep edge WAF header stripping active to block external x-middleware-subrequest spoofing, while using RscGuard in CI so every Server Action and Route Handler enforces local session authorization regardless of edge configuration.",
    pitfalls: [
      "Middleware matchers using regex exclusions can accidentally skip /api/admin or Server Action POST requests carrying Next-Action headers.",
      "Trusting x-middleware-subrequest or x-user-id headers inside backend handlers without cryptographic verification enables privilege escalation.",
      "Checking session existence without scoping mutations by session.user.id creates horizontal IDOR vulnerabilities across tenant records.",
    ],
    rows: [
      ["Middleware Single-Point Risk", "Flags middleware-only auth & matcher gaps (RSC-05)", "Edge WAF blocks known headers but misses missing handler auth"],
      ["Server Action Auth", "Requires auth()/getUser() inside every mutation (RSC-01)", "WAF cannot inspect application-level tenant ownership"],
      ["Redirect Error Handling", "Catches redirect() trapped in try/catch blocks (RSC-06)", "Edge logs only show generic HTTP 500 responses"],
      ["Deployment Gate", "Blocks unsafe PRs in GitHub Actions in <5ms", "Reactive patching after security advisory alerts"],
    ],
    faqs: [
      {
        q: "Is patching Next.js enough to prevent middleware auth bypasses?",
        a: "Upgrading Next.js fixes CVE-2025-29927 header spoofing, but defense-in-depth still requires verifying auth() inside every Server Action, Route Handler, and Server Component data loader.",
      },
      {
        q: "Why does RscGuard flag redirect() inside try/catch blocks?",
        a: "Next.js implements redirect() and notFound() by throwing special internal errors. A broad catch (err) block swallows that redirect and either renders the protected page or throws a 500.",
      },
      {
        q: "Can RscGuard audit single files pasted by an AI coding agent?",
        a: "Yes. Both POST /api/rsc/audit and the audit_rsc_code MCP tool accept raw code strings and return line-numbered findings plus a hardened wrapper.",
      },
      {
        q: "Which middleware matcher patterns commonly leave Server Actions exposed?",
        a: "Negative-lookahead matchers that exclude _next/static or api paths or omit root routes let attackers POST directly to page paths with Next-Action headers unless each Server Action checks auth() itself.",
      },
      {
        q: "How much does it cost to integrate RscGuard into GitHub Actions?",
        a: "Running the CLI via npx -y github:gewenbo01-debug/rscguard-x402 --scan-dir ./src is free and offline; teams wanting drop-in TypeScript auth wrappers can unlock the 8-file MIT kit for $19 once.",
      },
    ],
  },
  {
    slug: "next-public-env-secrets-and-cookie-hardening-guide",
    title: "NEXT_PUBLIC_* Secret Exposure, Cookie Flags & next.config Security Guide",
    description:
      "Prevent Cursor and Lovable apps from bundling Supabase service_role or Stripe secret keys via NEXT_PUBLIC_ prefixes and insecure cookies.",
    summary:
      "AI coding assistants frequently resolve build errors by prefixing secret environment variables with NEXT_PUBLIC_, baking admin credentials straight into public browser JavaScript. RscGuard's RSC-03, RSC-08, and RSC-10 rules block leaked public keys, wildcard image proxies, and non-HttpOnly session cookies.",
    competitor: "Manual .env Audits & Secret Scanners (Gitleaks)",
    competitorRule:
      "Use Gitleaks to catch hardcoded literal keys in Git history; add RscGuard to catch framework-specific variable naming bugs like NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY where no hardcoded secret literal exists in source.",
    pitfalls: [
      "Naming an env var NEXT_PUBLIC_DATABASE_URL or NEXT_PUBLIC_STRIPE_SECRET inlines the live secret into static client JS bundles at build time.",
      "Setting images.remotePatterns hostname to '**' turns Next.js /_next/image into an open image proxy vulnerable to SSRF and bandwidth abuse.",
      "Storing auth tokens in localStorage or calling cookies().set() without httpOnly: true exposes sessions to any third-party script XSS.",
    ],
    rows: [
      ["NEXT_PUBLIC_ Secret Prefix", "Blocks secret/service_role/private keys in RSC-03", "Generic regex secret scanners miss env variable names"],
      ["next.config Wildcards", "Flags hostname: '**', allowedOrigins: ['*'], ignoreBuildErrors", "Default Next.js lint ignores permissive config wildcards"],
      ["Session Storage Hygiene", "Catches missing httpOnly/secure/sameSite & localStorage JWTs", "Usually missed until third-party penetration test"],
      ["Fix Synthesis", "Outputs hardened next.config & cookie helper snippet", "Requires manual reading of Next.js security docs"],
    ],
    faqs: [
      {
        q: "Why do generic secret scanners miss NEXT_PUBLIC_DATABASE_URL?",
        a: "Because the repository only contains the variable name process.env.NEXT_PUBLIC_DATABASE_URL, not the secret string itself. Framework-aware checks must inspect the NEXT_PUBLIC_ prefix.",
      },
      {
        q: "Why is images.remotePatterns hostname '**' dangerous?",
        a: "Allowing arbitrary external hostnames lets attackers abuse your /_next/image optimizer to proxy malicious SVG/HTML payloads or rack up Vercel image optimization bills.",
      },
      {
        q: "How much does RscGuard cost for open-source or team CI?",
        a: "The CLI, web tester, and 2-file sample kit are free. Paid Base USDC API calls are $0.002-$0.003, and the self-hosted 8-file MIT kit is $19 one-time.",
      },
      {
        q: "Why should ignoreBuildErrors: true never ship in next.config.mjs?",
        a: "Bypassing TypeScript and ESLint checks during production builds hides broken auth return types, missing await statements on auth(), and unsafe any casts around Server Action inputs.",
      },
      {
        q: "How can I prevent AI agents from adding NEXT_PUBLIC_ to secret keys?",
        a: "Install claude-pretool-hook.mjs from the RscGuard kit as a Claude Code PreToolUse hook so any edit introducing NEXT_PUBLIC_*SECRET or SERVICE_ROLE is blocked before disk write.",
      },
    ],
  },
  {
    slug: "harden-nextjs-ssrf-open-redirect-and-xss-sinks",
    title: "Harden Next.js Route Handlers Against SSRF, Open Redirects & XSS Sinks",
    description:
      "Detect unvalidated fetch(userUrl), redirect(searchParams.next), and dangerouslySetInnerHTML in Next.js App Router before shipping.",
    summary:
      "Route Handlers and Server Components often forward query parameters straight into fetch(), redirect(), or dangerouslySetInnerHTML. RscGuard's RSC-07 and RSC-09 rules catch unvalidated URLs and HTML sinks in milliseconds and generate strict relative-path and allowlist guards.",
    competitor: "Dynamic DAST Scanners (OWASP ZAP / Burp Suite)",
    competitorRule:
      "Run DAST tools against staging URLs for runtime header and injection probing; run RscGuard locally on every diff so SSRF, open redirects, and unsafe HTML sinks never reach staging in the first place.",
    pitfalls: [
      "Passing searchParams.next or req.nextUrl.searchParams.get('redirect') directly to redirect() lets phishing links bounce through your trusted domain.",
      "Calling fetch(body.webhookUrl) inside a Route Handler without blocking 169.254.169.254 and RFC1918 ranges exposes cloud metadata endpoints.",
      "Rendering markdown or JSON-LD via dangerouslySetInnerHTML without escaping '<' allows script tag breakout.",
    ],
    rows: [
      ["Open Redirect Detection", "Catches redirect(searchParams.*) & NextResponse.redirect (RSC-09)", "DAST scanners require live authenticated crawl paths"],
      ["SSRF Guardrail", "Flags dynamic fetch(req/body/searchParams) without allowlist", "Often discovered only via cloud billing or IAM alerts"],
      ["XSS Sink Audit", "Flags dangerouslySetInnerHTML, eval(), and new Function() (RSC-07)", "Requires full browser DOM fuzzing in traditional DAST"],
      ["CI Runtime Overhead", "<5ms deterministic scan per commit", "10-45 minutes per staging DAST pipeline run"],
    ],
    faqs: [
      {
        q: "How do I validate a redirect target safely in Next.js?",
        a: "Require the path to start with a single '/' and never '//', or parse against new URL(target, origin) and reject any URL whose origin differs from your canonical host.",
      },
      {
        q: "Can RscGuard block cloud metadata SSRF in Route Handlers?",
        a: "Yes. RSC-09 flags dynamic fetch() targets sourced from request bodies, headers, or searchParams that lack hostname allowlisting or private-IP assertions.",
      },
      {
        q: "Does RscGuard support Claude Code PreToolUse hooks?",
        a: "Yes. The $19 MIT kit includes claude-pretool-hook.mjs to block unauthenticated Server Actions and NEXT_PUBLIC_ secret leaks before edits land on disk.",
      },
      {
        q: "Why is JSON-LD script injection a risk in Next.js App Router pages?",
        a: "Calling dangerouslySetInnerHTML with JSON.stringify(data) fails to escape '<', allowing crafted product titles or user names containing </script> to inject arbitrary inline JavaScript.",
      },
      {
        q: "What HTTP headers does RscGuard expose on paid x402 API calls?",
        a: "Every paid endpoint returns HTTP 402 with Base64 PAYMENT-REQUIRED metadata (Base Mainnet USDC) and settles via the payapi.network facilitator before returning verified JSON.",
      },
    ],
  },
];
