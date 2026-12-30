import assert from "node:assert/strict";
import http from "node:http";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SAMPLE_HARDENED_RSC_MODULE,
  SAMPLE_NEXT_CONFIG_AND_SSRF,
  SAMPLE_RSC_FLIGHT_AND_ENV_LEAK,
  SAMPLE_VULNERABLE_SERVER_ACTION,
  auditRscCode,
  calculateRscTco,
  synthesizeHardenedRsc,
} from "../src/rscEngine.js";
import { PAY_TO_ADDRESS, PRICING, RSCGUARD_GUIDES } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

// 1. Deterministic 10-rule Next.js RSC & Server Actions firewall tests
{
  const actionBlock = auditRscCode({ codeText: SAMPLE_VULNERABLE_SERVER_ACTION });
  assert.equal(actionBlock.verdict, "BLOCK");
  assert.ok(actionBlock.findings.some((f) => f.ruleId === "RSC-01"));
  assert.ok(actionBlock.findings.some((f) => f.ruleId === "RSC-02"));
  assert.ok(actionBlock.findings.some((f) => f.ruleId === "RSC-04"));
  assert.ok(actionBlock.findings.some((f) => f.ruleId === "RSC-06"));

  const flightLeak = auditRscCode({ codeText: SAMPLE_RSC_FLIGHT_AND_ENV_LEAK });
  assert.equal(flightLeak.verdict, "BLOCK");
  assert.ok(flightLeak.findings.some((f) => f.ruleId === "RSC-03"));
  assert.ok(flightLeak.findings.some((f) => f.ruleId === "RSC-07"));
  assert.ok(flightLeak.findings.some((f) => f.ruleId === "RSC-10"));

  const configSsrf = auditRscCode({ codeText: SAMPLE_NEXT_CONFIG_AND_SSRF });
  assert.equal(configSsrf.verdict, "BLOCK");
  assert.ok(configSsrf.findings.some((f) => f.ruleId === "RSC-05"));
  assert.ok(configSsrf.findings.some((f) => f.ruleId === "RSC-08"));
  assert.ok(configSsrf.findings.some((f) => f.ruleId === "RSC-09"));

  const safe = auditRscCode({ codeText: SAMPLE_HARDENED_RSC_MODULE });
  assert.equal(safe.verdict, "PASS");
  assert.equal(safe.securityScore, 100);

  const hardened = synthesizeHardenedRsc({ codeText: SAMPLE_VULNERABLE_SERVER_ACTION });
  assert.ok(hardened.hardenedSnippets.serverOnlyHeader.includes('import "server-only"'));
  assert.ok(hardened.hardenedSnippets.withServerAuthSnippet.includes("withServerAuth"));
  assert.ok(hardened.hardenedSnippets.dtoAllowlistSnippet.includes("pickPublicUserDto"));
  assert.ok(hardened.hardenedSnippets.safeRedirectHelper.includes("isRedirectError"));
}

// 2. TCO, ZIP, Token & On-chain ERC-20 receipt verification tests
{
  const tco = calculateRscTco({ developers: 5, monthlySaasPerSeatUsd: 49, releasesPerMonth: 30 });
  assert.equal(tco.annualSaasTaxUsd, 2940);
  assert.ok(tco.netFirstYearSavingsUsd > 5000);

  const zip = buildZipBuffer();
  assert.equal(zip.slice(0, 2).toString(), "PK");

  const tok = signKitToken({ txHash: "0x" + "a".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
  const v = verifyKitToken(tok);
  assert.equal(v.valid, true);

  const receipt = {
    status: "0x1",
    transactionHash: "0x" + "b".repeat(64),
    logs: [
      {
        address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        topics: [
          "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
          "0x" + "0".repeat(24) + "1".repeat(40),
          "0x" + "0".repeat(24) + PAY_TO_ADDRESS.slice(2).toLowerCase(),
        ],
        data: "0x" + (19_000_000n).toString(16),
      },
    ],
  };
  const ev = evaluateTransferReceipt({ receipt, chainKey: "base", minUsd: PRICING.kitUsd });
  assert.equal(ev.ok, true);
  assert.equal(ev.amountUsd, 19);
}

// 3. HTTP + x402 402-first + MCP integration tests
{
  const srv = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const port = srv.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    const getPaths = [
      "/",
      "/icon.svg",
      "/robots.txt",
      "/sitemap.xml",
      "/llms.txt",
      "/openapi.json",
      "/.well-known/x402.json",
      "/.well-known/mcp.json",
      "/api/health",
      "/api/kit-manifest",
      "/api/sample/audit",
      "/api/sample/harden",
      "/api/sample/tco",
      "/api/sample/fixtures",
      "/api/sample-kit",
      "/badge.svg",
      "/report",
      ...RSCGUARD_GUIDES.map((g) => `/guides/${g.slug}`),
    ];
    for (const p of getPaths) {
      const r = await fetch(`${base}${p}`);
      assert.equal(r.status, 200, `GET ${p} failed`);
      const h = await fetch(`${base}${p}`, { method: "HEAD" });
      assert.equal(h.status, 200, `HEAD ${p} failed`);
    }

    for (const p of ["/api/rsc/audit", "/api/rsc/harden", "/api/rsc/tco"]) {
      const r = await fetch(`${base}${p}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      assert.equal(r.status, 402, `POST ${p} should return 402`);
      assert.ok(r.headers.get("payment-required"), `Missing PAYMENT-REQUIRED on ${p}`);
    }
    const rFix = await fetch(`${base}/api/rsc/fixtures`);
    assert.equal(rFix.status, 402);

    const mcpRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(mcpRes.status, 200);
    const mcpJson = await mcpRes.json();
    assert.equal(mcpJson.result.tools.length, 4);
    for (const t of mcpJson.result.tools) {
      assert.equal(t.annotations.readOnlyHint, true);
    }

    const callRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "synthesize_rsc_hardening", arguments: { sample: true } },
      }),
    });
    const callJson = await callRes.json();
    assert.ok(callJson.result.content[0].text.includes("withServerAuth"));
  } finally {
    srv.close();
  }
}

// 4. CLI & stdio MCP round-trip test
{
  const cliPath = path.join(PROJECT_ROOT, "bin", "cli.mjs");
  const auditCli = spawnSync("node", [cliPath, "--audit", "--sample"], { encoding: "utf8" });
  assert.equal(auditCli.status, 1);
  assert.ok(auditCli.stdout.includes("RSC-01"));

  const hardenCli = spawnSync("node", [cliPath, "--harden", "--sample"], { encoding: "utf8" });
  assert.equal(hardenCli.status, 0);
  assert.ok(hardenCli.stdout.includes("pickPublicUserDto"));

  const stdioCli = spawnSync(
    "node",
    [cliPath, "--stdio"],
    {
      input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n",
      encoding: "utf8",
    }
  );
  assert.equal(stdioCli.status, 0);
  assert.ok(stdioCli.stdout.includes("audit_rsc_code"));
}

console.log("ALL rscguard-x402 TESTS PASSED");
