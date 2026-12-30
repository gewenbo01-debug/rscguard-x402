# RscGuard x402 · Next.js App Router, RSC & Server Actions Firewall

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-rscguard-x402-451a4c8a/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-rscguard-x402-451a4c8a)

Zero-AST deterministic security firewall for **Next.js App Router**, **React Server Components (RSC)**, and **`'use server'` Server Actions**, available as a web tester, `$0.002` Base USDC x402 API, Streamable HTTP MCP, and zero-network CLI.

## Links

- **Live:** [rscguard.psyverse.fun](https://rscguard.psyverse.fun)
- **MCP Endpoint:** `https://rscguard.psyverse.fun/mcp`
- **x402 Catalog:** `https://rscguard.psyverse.fun/.well-known/x402.json`
- **GitHub:** [github.com/gewenbo01-debug/rscguard-x402](https://github.com/gewenbo01-debug/rscguard-x402)
- **Sovereign Bundle:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## 10 Deterministic Rules (`RSC-01` .. `RSC-10`)

- `RSC-01`: Unauthenticated `'use server'` Server Action database mutations
- `RSC-02`: Raw ORM/DB entity passed into `'use client'` props (`__next_f` RSC flight payload leak)
- `RSC-03`: `NEXT_PUBLIC_*` secret / service_role / database URL exposure
- `RSC-04`: Missing `import "server-only"` guard on privileged DB/admin modules
- `RSC-05`: `x-middleware-subrequest` header trust & middleware-only auth matcher gaps (CVE-2025-29927)
- `RSC-06`: `redirect()` / `notFound()` swallowed inside `try/catch` blocks
- `RSC-07`: `dangerouslySetInnerHTML`, `eval()`, and `new Function()` XSS sinks
- `RSC-08`: Wildcard `next.config.*` `images.remotePatterns`, `allowedOrigins: ["*"]`, or `ignoreBuildErrors: true`
- `RSC-09`: Route Handler / Server Action SSRF & open redirect sinks
- `RSC-10`: `cookies().set()` missing `httpOnly`/`secure` or client `localStorage` token storage

## Quick CLI & Local MCP

```bash
npx -y github:gewenbo01-debug/rscguard-x402 --scan-dir ./src
npx -y github:gewenbo01-debug/rscguard-x402 --audit --sample
npx -y github:gewenbo01-debug/rscguard-x402 --stdio
```

## License

MIT · Part of [Psyverse](https://psyverse.fun) (`0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C`).
