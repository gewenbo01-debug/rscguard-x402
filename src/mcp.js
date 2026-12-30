import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditRscCode,
  calculateRscTco,
  getSampleAudit,
  getSampleHardening,
  synthesizeHardenedRsc,
  validateRscInput,
} from "./rscEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_rsc_code",
    description:
      "Deterministic 10-rule Next.js App Router, React Server Components & Server Actions auditor catching unauthenticated 'use server' mutations, raw ORM entity flight leaks, NEXT_PUBLIC_ secret prefixes, missing 'server-only', CVE-2025-29927 middleware bypasses, swallowed redirect() calls, XSS, next.config wildcards, SSRF, and insecure cookies.",
    annotations: {
      title: "10-Rule Next.js RSC & Server Action Security Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        codeText: { type: "string", maxLength: 262144, description: "Next.js TS/JS/JSX/TSX/config source snippet" },
        framework: { type: "string", description: "Framework label (nextjs-app-router, react-server-components)" },
        environment: { type: "string", description: "Target environment label (production, staging, ci)" },
        sample: { type: "boolean", description: "Return calibrated vulnerable Server Action audit sample" },
      },
    },
  },
  {
    name: "synthesize_rsc_hardening",
    description:
      "Synthesize drop-in Next.js hardening wrappers: import 'server-only', withServerAuth(), pickPublicUserDto() allowlist mapper, isRedirectError rethrow helper, and strict next.config.mjs.",
    annotations: {
      title: "Next.js RSC & Server Action Hardening Synthesizer",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        codeText: { type: "string", maxLength: 262144, description: "Next.js source snippet to harden" },
        framework: { type: "string", description: "Framework label (nextjs-app-router)" },
        sample: { type: "boolean", description: "Return calibrated Server Action hardening synthesis sample" },
      },
    },
  },
  {
    name: "calculate_rsc_tco",
    description:
      "Calculate annual Snyk Code / Aikido ($40-$99/seat/mo) & leak incident savings vs $0/mo self-hosted RscGuard.",
    annotations: {
      title: "Next.js AppSec TCO Calculator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        developers: { type: "number", minimum: 1, description: "Number of full-stack/Next.js developers" },
        monthlySaasPerSeatUsd: { type: "number", minimum: 0, description: "Monthly cloud SAST fee per seat" },
        releasesPerMonth: { type: "number", minimum: 1, description: "Production deployments per month" },
        estimatedLeakIncidentUsd: { type: "number", minimum: 0, description: "Cost per RSC data leak or auth bypass incident" },
      },
    },
  },
  {
    name: "get_rscguard_health",
    description: "Check RscGuard x402 service health, Base USDC treasury address & Next.js RSC firewall readiness.",
    annotations: {
      title: "RscGuard Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const output = await runner();
  return {
    content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
  };
}

const SUPPORTED_PROTOCOL_VERSIONS = ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INSTRUCTIONS =
  "Use get_rscguard_health, audit_rsc_code, synthesize_rsc_hardening, and calculate_rsc_tco to detect Next.js App Router, React Server Components & Server Actions auth gaps, __next_f payload leaks, and SSRF traps. Sample queries run free; paid x402 headers settle via Base USDC.";

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }

  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const requested = typeof params?.protocolVersion === "string" ? params.protocolVersion.trim() : "";
    const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : SUPPORTED_PROTOCOL_VERSIONS[0];
    return jsonRpcResult(id, {
      protocolVersion: negotiated,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      instructions: SERVER_INSTRUCTIONS,
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "get_rscguard_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              ok: true,
              service: SERVICE_NAME,
              version: SERVICE_VERSION,
              canonicalUrl: baseUrl,
              tools: TOOL_LIST.map((t) => t.name),
            }),
          },
        ],
      });
    }

    if (name === "audit_rsc_code") {
      const result = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/rsc/audit",
        amountAtomic: PRICING.auditAtomic,
        description: "10-Rule Next.js RSC & Server Action Security Audit ($0.002 Base USDC)",
        runner: async () => {
          if (args.sample || !args.codeText) return getSampleAudit("vulnerable_server_action");
          const check = validateRscInput(args);
          if (!check.ok) return { ok: false, error: check.error };
          return auditRscCode(args);
        },
      });
      return jsonRpcResult(id, result);
    }

    if (name === "synthesize_rsc_hardening") {
      const result = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/rsc/harden",
        amountAtomic: PRICING.hardenAtomic,
        description: "Next.js RSC & Server Action Hardening Synthesizer ($0.003 Base USDC)",
        runner: async () => {
          if (args.sample || !args.codeText) return getSampleHardening("vulnerable_server_action");
          const check = validateRscInput(args);
          if (!check.ok) return { ok: false, error: check.error };
          return synthesizeHardenedRsc(args);
        },
      });
      return jsonRpcResult(id, result);
    }

    if (name === "calculate_rsc_tco") {
      const result = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/rsc/tco",
        amountAtomic: PRICING.tcoAtomic,
        description: "Next.js AppSec Governance TCO Calculator ($0.002 Base USDC)",
        runner: async () => calculateRscTco(args),
      });
      return jsonRpcResult(id, result);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
