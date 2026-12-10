# Security Policy

## Reporting a Vulnerability

Do **not** open a public GitHub issue for security vulnerabilities.

Please report suspected vulnerabilities in `zentinel-mcp` or the Zentinel platform privately:

- **Email:** `hello@zentinel.dev`
- **Security Policy (`security.txt`):** https://zentinel.dev/.well-known/security.txt
- **Trust & Data Handling:** https://zentinel.dev/trust

We acknowledge reports within 24 hours.

## Security Design Principles of `zentinel-mcp`

1. **Zero third-party runtime dependencies:** Built exclusively on Node.js 20+ standard library modules (`node:readline`) and `fetch` to eliminate npm supply-chain risk.
2. **Environment-scoped API keys:** Reads `ZENTINEL_API_KEY` from process environment variables rather than CLI arguments (preventing exposure in `ps` process listings) or repository config files.
3. **Strict TLS & redirect blocking:** Connects over HTTPS to `https://app.zentinel.dev/api/mcp` with `redirect: "error"` so Bearer credentials are never forwarded across HTTP redirects.
4. **Separation of duties:** An AI coding agent connected via MCP can read published findings and submit a commit SHA or PR link to `request_retest`, but **cannot** close a finding, alter severity, or view another organization's data. Findings close only after an independent Zentinel security engineer replays the exploit and confirms the fix.
