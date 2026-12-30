export const SAMPLE_VULNERABLE_SERVER_ACTION = `"use server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function updateBillingEmail(userId: string, email: string) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { email },
    });
    if (!user) redirect("/login");
    return <BillingCard user={user} />;
  } catch (err) {
    return { ok: false };
  }
}
`;

export const SAMPLE_RSC_FLIGHT_AND_ENV_LEAK = `"use client";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";

const adminKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

export function AccountBanner({ user }: { user: any }) {
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_token", user.sessionToken);
  }
  cookies().set("sid", user.sessionToken);
  return <div dangerouslySetInnerHTML={{ __html: user.bioHtml }} />;
}
`;

export const SAMPLE_NEXT_CONFIG_AND_SSRF = `// next.config.mjs & app/api/proxy/route.ts
export const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  experimental: {
    serverActions: { allowedOrigins: ["*"] },
  },
  typescript: { ignoreBuildErrors: true },
};

export async function GET(req: Request) {
  const bypass = req.headers.get("x-middleware-subrequest");
  const url = new URL(req.url).searchParams.get("target") || "";
  const res = await fetch(url);
  return Response.redirect(new URL(req.url).searchParams.get("next") || "/");
}
`;

export const SAMPLE_HARDENED_RSC_MODULE = `"use server";
import "server-only";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";

export function pickPublicUserDto(u: { id: string; name: string | null; plan: string }) {
  return { id: u.id, name: u.name, plan: u.plan };
}

export async function updateProfileName(name: string) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  try {
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: { name: String(name).slice(0, 80) },
      select: { id: true, name: true, plan: true },
    });
    const cookieStore = await cookies();
    cookieStore.set("pref_updated", "1", { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    return pickPublicUserDto(updated);
  } catch (err) {
    if (isRedirectError(err)) throw err;
    throw err;
  }
}
`;

const RULES = [
  {
    ruleId: "RSC-01",
    severity: "critical",
    penalty: 28,
    title: "Unauthenticated 'use server' Server Action mutation",
    remediation: "Enforce session verification (await auth() / getUser()) at the top of every Server Action and scope writes by session.user.id.",
    detect(code) {
      const hasUseServer = /['"]use server['"]/.test(code);
      const hasMutation = /\b(?:prisma\.[a-zA-Z0-9_]+\.(?:create|update|delete|upsert)|db\.(?:insert|update|delete)|supabase\.from\([^)]+\)\.(?:insert|update|delete|upsert))\b/.test(code);
      const hasAuthGuard = /\b(?:auth|getServerSession|getSession|getUser|requireAuth|verifySession|currentUser)\s*\(/.test(code);
      if (hasUseServer && hasMutation && !hasAuthGuard) {
        return { matched: true, evidence: "'use server' performs DB mutation without auth()/getSession()/getUser() guard" };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-02",
    severity: "critical",
    penalty: 25,
    title: "Raw ORM/DB record passed into Client Component or sensitive keys exposed in RSC props",
    remediation: "Use explicit Prisma select / Drizzle columns and pass objects through pickPublicUserDto() before crossing into 'use client' JSX props.",
    detect(code) {
      const passesRawProp = /<[A-Z][A-Za-z0-9_]*\b[^>]*(?:\{\.\.\.(?:user|account|session|customer|record|row)\}|(?:user|account|session|customer|record|row)=\{(?:user|account|session|customer|record|row)\})/.test(code);
      const hasOrmQuery = /\b(?:prisma\.[a-zA-Z0-9_]+\.(?:findUnique|findFirst|findMany|create|update)|db\.select\s*\(|supabase\.from\s*\()/.test(code);
      const hasExplicitSelect = /\bselect\s*:\s*\{/.test(code) || /\bpickPublic[A-Za-z0-9_]*\b/.test(code);
      const leaksSensitiveField = /\b(?:passwordHash|password_hash|resetToken|stripeCustomerId|sessionToken|apiKey|privateKey)\b/.test(code);
      if ((passesRawProp && (hasOrmQuery || !hasExplicitSelect)) || (leaksSensitiveField && /['"]use (?:client|server)['"]/.test(code))) {
        return { matched: true, evidence: "Raw ORM entity or sensitive fields crossed component/RSC flight boundary without DTO whitelist" };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-03",
    severity: "critical",
    penalty: 26,
    title: "NEXT_PUBLIC_* secret or admin credential prefix exposure",
    remediation: "Remove the NEXT_PUBLIC_ prefix from service-role keys, database URLs, Stripe secrets, and signing keys; read them only inside server-only modules.",
    detect(code) {
      const m = code.match(/\bNEXT_PUBLIC_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|API_KEY|DATABASE_URL|POSTGRES_URL|STRIPE_SK|WEBHOOK_SECRET|JWT_SECRET|SIGNING_KEY)[A-Z0-9_]*\b/);
      if (m) {
        return { matched: true, evidence: `Detected client-inlined secret prefix: ${m[0]}` };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-04",
    severity: "high",
    penalty: 16,
    title: "Missing 'server-only' import guard on privileged DB/admin module",
    remediation: "Add `import \"server-only\";` at line 1 of database, Stripe, and admin helper modules to trigger a compile-time error if imported by a Client Component.",
    detect(code) {
      const usesPrivilegedSdk = /(?:\b(?:prisma|drizzle|SUPABASE_SERVICE_ROLE_KEY|STRIPE_SECRET_KEY)\b|@\/lib\/(?:prisma|db))/.test(code);
      const hasServerOnly = /import\s+['"]server-only['"]/.test(code);
      const isClient = /['"]use client['"]/.test(code);
      if ((usesPrivilegedSdk && !hasServerOnly) || (isClient && /\b(?:prisma|db\.select|SUPABASE_SERVICE_ROLE_KEY)\b/.test(code))) {
        return { matched: true, evidence: "Server database/privileged SDK referenced without `import \"server-only\";` boundary guard" };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-05",
    severity: "critical",
    penalty: 24,
    title: "CVE-2025-29927 x-middleware-subrequest trust or middleware-only auth gap",
    remediation: "Never trust x-middleware-subrequest headers, upgrade Next.js past patched releases, and enforce auth inside every Server Action and Route Handler.",
    detect(code) {
      const trustsHeader = /x-middleware-subrequest/i.test(code);
      const weakMatcher = /export\s+const\s+config\s*=\s*\{[\s\S]*matcher\s*:[\s\S]*(?:\(\?\!.*api|\/dashboard\/:path\*)/.test(code);
      if (trustsHeader || weakMatcher) {
        return {
          matched: true,
          evidence: trustsHeader ? "References spoofable `x-middleware-subrequest` header" : "Middleware matcher uses partial exclusion pattern that leaves Route Handlers/Actions exposed",
        };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-06",
    severity: "high",
    penalty: 14,
    title: "redirect() or notFound() swallowed inside try/catch block",
    remediation: "Call redirect()/notFound() outside try/catch or rethrow `if (isRedirectError(err)) throw err;` before handling errors.",
    detect(code) {
      const inTryCatch = /try\s*\{[\s\S]*?\b(?:redirect|notFound)\s*\([\s\S]*?\}\s*catch\b/.test(code);
      const rethrows = /\b(?:isRedirectError|isNotFoundError|NEXT_REDIRECT|NEXT_NOT_FOUND)\b/.test(code);
      if (inTryCatch && !rethrows) {
        return { matched: true, evidence: "redirect()/notFound() invoked inside try/catch without rethrowing NEXT_REDIRECT" };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-07",
    severity: "high",
    penalty: 18,
    title: "Unsanitized dangerouslySetInnerHTML / eval() / new Function() XSS sink",
    remediation: "Remove dangerouslySetInnerHTML or sanitize with DOMPurify and escape '<' in serialized JSON-LD; never pass request data to eval().",
    detect(code) {
      const m = code.match(/\b(?:dangerouslySetInnerHTML|eval\s*\(|new\s+Function\s*\()/);
      if (m) {
        return { matched: true, evidence: `Detected unsafe DOM/code execution sink: ${m[0]}` };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-08",
    severity: "high",
    penalty: 14,
    title: "Permissive next.config.* image remotePatterns, allowedOrigins, or ignored build errors",
    remediation: "Pin images.remotePatterns to exact CDN hostnames, restrict serverActions.allowedOrigins, and keep TypeScript/ESLint build checks enabled.",
    detect(code) {
      const hits = [];
      if (/hostname\s*:\s*['"]\*\*?['"]/.test(code)) hits.push("remotePatterns wildcard hostname");
      if (/allowedOrigins\s*:\s*\[\s*['"]\*['"]/.test(code)) hits.push("serverActions.allowedOrigins: ['*']");
      if (/ignoreBuildErrors\s*:\s*true/.test(code)) hits.push("typescript.ignoreBuildErrors: true");
      if (/ignoreDuringBuilds\s*:\s*true/.test(code)) hits.push("eslint.ignoreDuringBuilds: true");
      if (hits.length) {
        return { matched: true, evidence: hits.join(", ") };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-09",
    severity: "high",
    penalty: 16,
    title: "Dynamic Route Handler / Server Action SSRF or Open Redirect sink",
    remediation: "Validate redirect targets as single-leading-slash relative paths and enforce HTTPS + public-IP allowlists before server-side fetch().",
    detect(code) {
      const dynamicFetch = /\bfetch\s*\(\s*(?:url|target|webhookUrl|endpoint|searchParams\.[a-zA-Z0-9_]+|new\s+URL\([^\n]+\)\.searchParams)/.test(code);
      const openRedirect = /\b(?:Response\.redirect|NextResponse\.redirect|redirect)\s*\([^)]*searchParams/.test(code);
      if (dynamicFetch || openRedirect) {
        return {
          matched: true,
          evidence: openRedirect ? "Redirect target read directly from searchParams" : "Server fetch() invoked with dynamic user-supplied URL without host allowlist",
        };
      }
      return { matched: false };
    },
  },
  {
    ruleId: "RSC-10",
    severity: "medium",
    penalty: 10,
    title: "Insecure session cookie flags or client localStorage token persistence",
    remediation: "Set { httpOnly: true, secure: true, sameSite: 'lax' } on auth cookies and remove auth tokens from browser localStorage.",
    detect(code) {
      const cookieCall = /cookies\(\)\s*\.set\s*\([\s\S]{0,220}?\)/.exec(code);
      const badCookie = cookieCall && (!/httpOnly\s*:\s*true/.test(cookieCall[0]) || !/secure\s*:\s*true/.test(cookieCall[0]));
      const badLocalStorage = /localStorage\.setItem\s*\([^)]*(?:token|jwt|auth|session|secret)/i.test(code);
      if (badCookie || badLocalStorage) {
        return {
          matched: true,
          evidence: badCookie ? "cookies().set() missing httpOnly: true / secure: true" : "Persisting auth/session token in client localStorage",
        };
      }
      return { matched: false };
    },
  },
];

export function validateRscInput(body = {}) {
  if (body.sample === true || body.scenario) return { ok: true };
  if (typeof body.codeText === "string" && body.codeText.trim().length > 0) {
    if (body.codeText.length > 262144) return { ok: false, error: "codeText exceeds 256 KB limit" };
    return { ok: true };
  }
  return { ok: false, error: "Provide codeText (string) or scenario/sample:true" };
}

export function auditRscCode({ codeText = "", framework = "nextjs-app-router", environment = "production" } = {}) {
  const source = String(codeText || "");
  const lines = source.split(/\r?\n/);
  const findings = [];
  let penaltyTotal = 0;

  for (const rule of RULES) {
    const res = rule.detect(source);
    if (res.matched) {
      penaltyTotal += rule.penalty;
      findings.push({
        ruleId: rule.ruleId,
        severity: rule.severity,
        penalty: rule.penalty,
        title: rule.title,
        evidence: res.evidence,
        remediation: rule.remediation,
      });
    }
  }

  const securityScore = Math.max(0, 100 - penaltyTotal);
  const hasCritical = findings.some((f) => f.severity === "critical");
  const verdict = hasCritical || securityScore < 75 ? "BLOCK" : findings.length > 0 ? "WARN" : "PASS";

  return {
    ok: true,
    framework,
    environment,
    linesAnalyzed: lines.length,
    verdict,
    securityScore,
    findingsCount: findings.length,
    criticalCount: findings.filter((f) => f.severity === "critical").length,
    highCount: findings.filter((f) => f.severity === "high").length,
    mediumCount: findings.filter((f) => f.severity === "medium").length,
    findings,
  };
}

export function synthesizeHardenedRsc({ codeText = "", framework = "nextjs-app-router" } = {}) {
  const audit = auditRscCode({ codeText, framework });
  const serverOnlyHeader = `import "server-only";`;
  const withServerAuthSnippet = `import { auth } from "@/lib/auth";

export async function withServerAuth<TInput, TResult>(
  handler: (ctx: { userId: string }, input: TInput) => Promise<TResult>,
  input: TInput
): Promise<TResult> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return handler({ userId: session.user.id }, input);
}`;

  const dtoAllowlistSnippet = `export function pickPublicUserDto<T extends { id: string; name?: string | null; plan?: string }>(record: T) {
  return {
    id: record.id,
    name: record.name ?? null,
    plan: record.plan ?? "free",
  };
}`;

  const safeRedirectHelper = `import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";

export function safeRelativeRedirect(nextPath: string | null | undefined, fallback = "/"): never {
  const candidate = String(nextPath || "").trim();
  const safe = candidate.startsWith("/") && !candidate.startsWith("//") ? candidate : fallback;
  redirect(safe);
}

export function rethrowNextControlFlow(err: unknown): void {
  if (isRedirectError(err)) throw err;
}`;

  const safeNextConfigSnippet = `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }],
  },
  experimental: {
    serverActions: { allowedOrigins: ["app.example.com"] },
  },
};
export default nextConfig;`;

  return {
    ok: true,
    framework,
    initialVerdict: audit.verdict,
    initialScore: audit.securityScore,
    findingsAddressed: audit.findings.map((f) => f.ruleId),
    hardenedSnippets: {
      serverOnlyHeader,
      withServerAuthSnippet,
      dtoAllowlistSnippet,
      safeRedirectHelper,
      safeNextConfigSnippet,
    },
  };
}

export function calculateRscTco({
  developers = 5,
  monthlySaasPerSeatUsd = 49,
  releasesPerMonth = 30,
  estimatedLeakIncidentUsd = 4500,
} = {}) {
  const devs = Math.max(1, Number(developers) || 5);
  const seatUsd = Math.max(0, Number(monthlySaasPerSeatUsd) || 0);
  const releases = Math.max(1, Number(releasesPerMonth) || 30);
  const incidentUsd = Math.max(0, Number(estimatedLeakIncidentUsd) || 4500);

  const annualSaasTaxUsd = Math.round(devs * seatUsd * 12);
  const rscGuardKitUsd = 19;
  const rscGuardPerCallYearUsd = Number((releases * 12 * 0.002).toFixed(2));
  const annualIncidentRiskReductionUsd = Math.round(incidentUsd * 0.65);
  const netFirstYearSavingsUsd = Math.round(
    annualSaasTaxUsd - rscGuardKitUsd + annualIncidentRiskReductionUsd
  );

  return {
    ok: true,
    inputs: {
      developers: devs,
      monthlySaasPerSeatUsd: seatUsd,
      releasesPerMonth: releases,
      estimatedLeakIncidentUsd: incidentUsd,
    },
    annualSaasTaxUsd,
    rscGuardSelfHostedKitUsd: rscGuardKitUsd,
    rscGuardPayPerCallYearUsd: rscGuardPerCallYearUsd,
    annualIncidentRiskReductionUsd,
    netFirstYearSavingsUsd,
  };
}

const SCENARIO_CODE = {
  vulnerable_server_action: SAMPLE_VULNERABLE_SERVER_ACTION,
  rsc_flight_and_env_leak: SAMPLE_RSC_FLIGHT_AND_ENV_LEAK,
  next_config_and_ssrf_trap: SAMPLE_NEXT_CONFIG_AND_SSRF,
  hardened_rsc_module: SAMPLE_HARDENED_RSC_MODULE,
};

export function getSampleAudit(scenario = "vulnerable_server_action") {
  const codeText = SCENARIO_CODE[scenario] || SAMPLE_VULNERABLE_SERVER_ACTION;
  return { scenario, ...auditRscCode({ codeText }) };
}

export function getSampleHardening(scenario = "vulnerable_server_action") {
  const codeText = SCENARIO_CODE[scenario] || SAMPLE_VULNERABLE_SERVER_ACTION;
  return { scenario, ...synthesizeHardenedRsc({ codeText }) };
}

export function generateRscFixtures() {
  return {
    ok: true,
    generatedAt: "2026-12-30",
    fixtures: [
      { id: "vulnerable_server_action", ...getSampleAudit("vulnerable_server_action") },
      { id: "rsc_flight_and_env_leak", ...getSampleAudit("rsc_flight_and_env_leak") },
      { id: "next_config_and_ssrf_trap", ...getSampleAudit("next_config_and_ssrf_trap") },
      { id: "hardened_rsc_module", ...getSampleAudit("hardened_rsc_module") },
    ],
  };
}
