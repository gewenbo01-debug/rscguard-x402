#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  auditRscCode,
  calculateRscTco,
  generateRscFixtures,
  getSampleAudit,
  getSampleHardening,
  synthesizeHardenedRsc,
} from "../src/rscEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--scan-dir")) {
  const rootDir = path.resolve(getArg("--scan-dir", "."));
  const files = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (["node_modules", ".git", ".next", "dist", "build"].includes(ent.name)) continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/\.(?:ts|tsx|js|jsx|mjs)$/.test(ent.name) || /^next\.config\./.test(ent.name) || /^\.env/.test(ent.name)) {
        files.push(p);
      }
    }
  }
  if (fs.existsSync(rootDir)) walk(rootDir);
  const combined = files.slice(0, 50).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const out = combined.trim()
    ? auditRscCode({ codeText: combined, environment: "ci-scan-dir" })
    : { ok: true, verdict: "PASS", securityScore: 100, findingsCount: 0, findings: [] };
  console.log(JSON.stringify({ scannedFiles: files.length, ...out }, null, 2));
  if (out.verdict === "BLOCK") process.exitCode = 1;
} else if (args.includes("--audit")) {
  const target = getArg("--audit");
  if (args.includes("--sample") || !target) {
    const out = getSampleAudit("vulnerable_server_action");
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  } else {
    const codeText = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditRscCode({ codeText });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--harden")) {
  if (args.includes("--sample")) {
    console.log(JSON.stringify(getSampleHardening("vulnerable_server_action"), null, 2));
  } else {
    const target = getArg("--harden");
    const codeText = target && fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target || "";
    console.log(JSON.stringify(synthesizeHardenedRsc({ codeText }), null, 2));
  }
} else if (args.includes("--tco")) {
  console.log(
    JSON.stringify(
      calculateRscTco({
        developers: Number(getArg("--devs", "5")),
        monthlySaasPerSeatUsd: Number(getArg("--seat", "49")),
        releasesPerMonth: Number(getArg("--releases", "30")),
      }),
      null,
      2
    )
  );
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateRscFixtures(), null, 2));
} else {
  console.log(`RscGuard x402 CLI (https://rscguard.psyverse.fun)
Usage:
  rscguard-x402 --stdio
  rscguard-x402 --audit --sample
  rscguard-x402 --harden --sample
  rscguard-x402 --scan-dir ./src
  rscguard-x402 --tco --devs 5 --seat 49
`);
}
