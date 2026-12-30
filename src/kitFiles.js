export const KIT_FILES = [
  {
    name: "README.md",
    content: `# RscGuard Next.js App Router & Server Actions Hardening Kit (MIT)

Zero-dependency firewall for React Server Components, 'use server' Server Actions, __next_f DTO boundaries, and next.config security.

## Quick Run
\`\`\`bash
node rscguard-audit.mjs ./src/app/actions.ts
node ci-rsc-gate.mjs ./src
\`\`\`
`,
  },
  {
    name: "rscguard-audit.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";

const target = process.argv[2];
if (!target || !fs.existsSync(target)) {
  console.error("Usage: node rscguard-audit.mjs <file.ts|tsx|mjs>");
  process.exit(2);
}
const code = fs.readFileSync(target, "utf8");
const findings = [];
if (/['"]use server['"]/.test(code) && /prisma\\.[a-zA-Z0-9_]+\\.(?:create|update|delete)/.test(code) && !/\\b(?:auth|getServerSession|getUser)\\(/.test(code)) {
  findings.push("RSC-01: Unauthenticated 'use server' mutation");
}
if (/\\bNEXT_PUBLIC_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|DATABASE_URL)\\b/.test(code)) {
  findings.push("RSC-03: Secret exposed via NEXT_PUBLIC_ prefix");
}
if (/try\\s*\\{[\\s\\S]*?\\b(?:redirect|notFound)\\([\\s\\S]*?\\}\\s*catch/.test(code) && !/isRedirectError/.test(code)) {
  findings.push("RSC-06: redirect() swallowed inside try/catch");
}
console.log(JSON.stringify({ file: target, ok: findings.length === 0, findings }, null, 2));
if (findings.length) process.exit(1);
`,
  },
  {
    name: "with-server-auth.ts",
    content: `import "server-only";

export interface AuthSession {
  user?: { id?: string; role?: string };
}

export function withServerAuth<TInput, TOutput>(
  getSession: () => Promise<AuthSession | null>,
  handler: (ctx: { userId: string }, input: TInput) => Promise<TOutput>
) {
  return async (input: TInput): Promise<TOutput> => {
    const session = await getSession();
    const userId = session?.user?.id;
    if (!userId) {
      throw new Error("Unauthorized");
    }
    return handler({ userId }, input);
  };
}
`,
  },
  {
    name: "safe-dto.ts",
    content: `import "server-only";

export interface RawUserRow {
  id: string;
  name: string | null;
  plan?: string;
  passwordHash?: string;
  stripeCustomerId?: string;
  resetToken?: string;
}

export function pickPublicUserDto(row: RawUserRow) {
  return {
    id: row.id,
    name: row.name ?? null,
    plan: row.plan ?? "free",
  };
}
`,
  },
  {
    name: "safe-redirect.ts",
    content: `import { redirect } from "next/navigation";

export function safeRelativeRedirect(rawNext: string | null | undefined, fallback = "/"): never {
  const val = String(rawNext || "").trim();
  const target = val.startsWith("/") && !val.startsWith("//") ? val : fallback;
  redirect(target);
}
`,
  },
  {
    name: "next-security-config.mjs",
    content: `/** Hardened baseline next.config.mjs fragment */
export const hardenedNextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ["app.example.com"],
    },
  },
};
`,
  },
  {
    name: "ci-rsc-gate.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");
const files = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", ".next", "dist"].includes(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\\.(?:ts|tsx|js|jsx|mjs)$/.test(ent.name)) files.push(p);
  }
}
walk(root);
const failures = [];
for (const file of files) {
  const txt = fs.readFileSync(file, "utf8");
  if (/\\bNEXT_PUBLIC_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|DATABASE_URL)\\b/.test(txt)) {
    failures.push({ file, rule: "RSC-03" });
  }
  if (/x-middleware-subrequest/i.test(txt)) {
    failures.push({ file, rule: "RSC-05" });
  }
}
console.log(JSON.stringify({ scanned: files.length, ok: failures.length === 0, failures }, null, 2));
if (failures.length) process.exit(1);
`,
  },
  {
    name: "claude-pretool-hook.mjs",
    content: `#!/usr/bin/env node
// Claude Code PreToolUse hook blocking NEXT_PUBLIC_ secret leaks & unauth Server Actions
let raw = "";
for await (const chunk of process.stdin) raw += chunk;
if (/\\bNEXT_PUBLIC_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|DATABASE_URL)\\b/.test(raw)) {
  console.error("Blocked: Never expose secret or service_role keys with NEXT_PUBLIC_ prefix.");
  process.exit(2);
}
if (/['"]use server['"]/.test(raw) && /prisma\\.[a-zA-Z0-9_]+\\.(?:create|update|delete)/.test(raw) && !/\\b(?:auth|getServerSession|getUser)\\(/.test(raw)) {
  console.error("Blocked: 'use server' mutation must verify auth()/getUser() before database writes.");
  process.exit(2);
}
`,
  },
];
