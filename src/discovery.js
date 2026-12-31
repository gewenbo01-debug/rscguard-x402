import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  RSCGUARD_GUIDES,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  calculateRscTco,
  generateRscFixtures,
  getSampleAudit,
  getSampleHardening,
} from "./rscEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/rsc/audit`,
      pricing: "$0.002 USDC (Base)",
      description:
        "10-rule Next.js App Router, React Server Components & Server Actions leak/auth/SSRF auditor ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditAtomic,
        "10-Rule Next.js RSC & Server Action Security Audit ($0.002 Base USDC)",
        `${baseUrl}/api/rsc/audit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/rsc/harden`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Synthesize drop-in withServerAuth(), pickPublicUserDto(), server-only guards & safeRedirect helpers ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.hardenAtomic,
        "Next.js RSC & Server Action Hardening Synthesizer ($0.003 Base USDC)",
        `${baseUrl}/api/rsc/harden`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/rsc/tco`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Calculate annual Snyk Code / Aikido ($40-$99/seat/mo) & leak savings vs self-hosted RscGuard ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.tcoAtomic,
        "Next.js AppSec Governance TCO Calculator ($0.002 Base USDC)",
        `${baseUrl}/api/rsc/tco`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/rsc/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Calibrated Next.js Server Action, RSC flight leak, and next.config security fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated Next.js RSC Security Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/rsc/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Next.js App Router, RSC & Server Actions Leak/Auth Firewall`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/audit`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Next.js App Router, React Server Components & Server Actions leak/auth/SSRF auditor and DTO hardening synthesizer via x402 ($0.002), MCP & CLI.",
    url: baseUrl,
    mcpEndpoint: `${baseUrl}/mcp`,
    transport: "streamable-http",
    payment: {
      protocol: "x402",
      network: "eip155:8453",
      asset: "USDC",
      payTo: PAY_TO_ADDRESS,
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleAudit = getSampleAudit("vulnerable_server_action");
  const sampleHarden = getSampleHardening("vulnerable_server_action");
  const sampleTco = calculateRscTco({});
  const sampleFixtures = generateRscFixtures();

  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Deterministic 10-rule Next.js App Router, React Server Components & Server Actions firewall, DTO hardening synthesizer, and Snyk/Aikido TCO calculator.",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          summary: "Service health & x402 treasury configuration",
          responses: { 200: { description: "Healthy service metadata" } },
        },
      },
      "/api/sample/audit": {
        get: {
          summary: "Free calibrated sample Server Action & RSC audit",
          responses: {
            200: {
              description: "Sample audit JSON",
              content: { "application/json": { example: sampleAudit } },
            },
          },
        },
      },
      "/api/rsc/audit": {
        post: {
          summary: "Paid x402 ($0.002 Base USDC) 10-rule Next.js RSC & Server Action security audit",
          "x-payment-info": { pricing: "$0.002 USDC", network: "eip155:8453" },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    codeText: { type: "string" },
                    framework: { type: "string" },
                    environment: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Audit report", content: { "application/json": { example: sampleAudit } } },
            402: { description: "x402 Payment Required ($0.002 Base USDC)" },
          },
        },
      },
      "/api/rsc/harden": {
        post: {
          summary: "Paid x402 ($0.003 Base USDC) synthesize withServerAuth, DTO whitelist & server-only wrappers",
          "x-payment-info": { pricing: "$0.003 USDC", network: "eip155:8453" },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    codeText: { type: "string" },
                    framework: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Hardening patch JSON", content: { "application/json": { example: sampleHarden } } },
            402: { description: "x402 Payment Required ($0.003 Base USDC)" },
          },
        },
      },
      "/api/rsc/tco": {
        post: {
          summary: "Paid x402 ($0.002 Base USDC) Snyk/Aikido seat & leak incident TCO calculator",
          "x-payment-info": { pricing: "$0.002 USDC", network: "eip155:8453" },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    developers: { type: "number" },
                    monthlySaasPerSeatUsd: { type: "number" },
                    releasesPerMonth: { type: "number" },
                    estimatedLeakIncidentUsd: { type: "number" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "TCO report", content: { "application/json": { example: sampleTco } } },
            402: { description: "x402 Payment Required ($0.002 Base USDC)" },
          },
        },
      },
      "/api/rsc/fixtures": {
        get: {
          summary: "Paid x402 ($0.002 Base USDC) calibrated Next.js RSC security fixtures",
          "x-payment-info": { pricing: "$0.002 USDC", network: "eip155:8453" },
          responses: {
            200: { description: "Fixtures JSON", content: { "application/json": { example: sampleFixtures } } },
            402: { description: "x402 Payment Required ($0.002 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic Next.js App Router, React Server Components & Server Actions leak/auth/SSRF firewall, DTO & withServerAuth hardening synthesizer, and zero-network CLI/MCP.

## Canonical Endpoints
- Web UI & Interactive Auditor: ${baseUrl}/
- Streamable HTTP MCP: ${baseUrl}/mcp
- x402 Discovery Catalog: ${baseUrl}/.well-known/x402.json
- OpenAPI Spec: ${baseUrl}/openapi.json
- Free Sample Audit: ${baseUrl}/api/sample/audit
- Paid x402 Audit ($0.002 Base USDC): ${baseUrl}/api/rsc/audit
- Paid x402 Harden ($0.003 Base USDC): ${baseUrl}/api/rsc/harden
- Paid x402 TCO ($0.002 Base USDC): ${baseUrl}/api/rsc/tco
- Paid x402 Fixtures ($0.002 Base USDC): ${baseUrl}/api/rsc/fixtures

## Local CLI & stdio MCP
\`\`\`bash
npx -y github:gewenbo01-debug/rscguard-x402 --scan-dir ./src
npx -y github:gewenbo01-debug/rscguard-x402 --stdio
\`\`\`

## Guides
${RSCGUARD_GUIDES.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`).join("\n")}

## Payment & Bundle
- PayTo: ${PAY_TO_ADDRESS} (Base USDC)
- Sovereign Portal: ${PAYMENT_PORTAL}
- All-121-Kit Bundle: ${HUB_URL}
`;
}
