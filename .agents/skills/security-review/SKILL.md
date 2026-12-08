---
name: security-review
description: "Review ValSpot code for exploitable security risks across the Next.js + TypeScript app: XSS and unsafe rendering, API routes and server actions, authentication and authorization (if present), user-submitted lineups and media uploads, secrets and NEXT_PUBLIC_ exposure, input validation, abuse controls, headers, and dependencies."
---

# ValSpot Security Review Skill

## Purpose

Use this skill when reviewing ValSpot for:

- security vulnerabilities
- authentication or authorization problems (if accounts exist)
- API route / server action hardening
- user-submitted content and media uploads
- secrets exposure
- logging or error leakage
- rate limiting / abuse protection
- production-readiness and deployment security

The goal is to find **evidence-backed, plausibly exploitable issues** while minimizing false positives.

ValSpot is a content site: lineup guides for every Valorant agent and map. Much of it may be static, public content. Scale every finding to what the code actually does — do not assume accounts, a database, or uploads exist unless the repo shows them.

---

# Review Principles

1. Prefer exploitable findings over theoretical concerns.
2. Require concrete code/configuration evidence for every finding.
3. Trace trust boundaries end-to-end before assigning severity.
4. Distinguish:
   - confirmed vulnerability
   - security weakness
   - defense-in-depth gap
   - test gap
   - assumption requiring verification
5. Do not invent ValSpot conventions or infrastructure that do not exist.
6. Do not report framework defaults as vulnerable without verifying how ValSpot configures them.
7. Do not downgrade broken access control because an endpoint is "hard to discover."
8. Prefer minimal remediation that fits the existing architecture.
9. Every Critical or High finding must include a plausible exploit path.

---

# Severity Guide

## Critical

- account takeover or authentication bypass
- arbitrary privilege escalation (e.g. any user can act as admin/moderator)
- remote code execution
- credential or signing-key compromise (including private keys in the client bundle)

## High

- broken object-level authorization (editing/deleting another user's lineups)
- stored XSS from user-submitted content
- sensitive credential disclosure
- unrestricted destructive actions
- serious SSRF
- arbitrary file read/write

## Medium

- meaningful defense-in-depth failures
- limited information disclosure
- insufficient abuse controls on public write endpoints (spam, upload flooding)
- unsafe upload behavior requiring additional conditions
- unbounded queries or request sizes enabling resource exhaustion

## Low

- minor information exposure
- hardening opportunities (missing headers where exploitation is unlikely)
- weak validation with limited security impact

Do not inflate severity merely because a topic sounds security-sensitive.

---

# ValSpot Security Invariants

## 1. Secrets Must Never Be Hardcoded or Publicly Bundled

Check source, tests, fixtures, `.env*`, config files, and CI workflows for API keys, database URLs with passwords, OAuth client secrets, signing keys, and cloud/storage credentials.

Anything under `NEXT_PUBLIC_*` is public, browser-readable data. A private key in `NEXT_PUBLIC_*` is **Critical** when it grants privileged access. Public identifiers and referrer-restricted browser keys are not automatically vulnerabilities.

Also verify server-only modules (DB clients, admin SDKs) are never imported into Client Components. Prefer the `server-only` package for those modules.

## 2. User-Submitted Content Must Not Execute

If users can submit lineups, descriptions, comments, or titles:

- Trace each field to its render sink. React escaping is safe by default.
- Flag XSS only when untrusted data reaches `dangerouslySetInnerHTML`, unsanitized markdown/HTML renderers, `href`/`src` attributes accepting `javascript:` URLs, or dynamic script/iframe injection.
- Validate URL fields (video links, external references) against an allowlist of schemes and, where practical, hosts (e.g. YouTube, Streamable).

## 3. Mutations Require Server-Side Authorization

If ValSpot has accounts, admin tools, or community submissions:

- Every API route and server action that writes data must authenticate the caller **on the server**.
- Ownership checks must happen server-side: user B must not edit or delete user A's lineup by changing an ID.
- Hidden UI controls or `if (user.role === "admin")` in a component are not authorization.
- Server actions are public POST endpoints — treat each one as an API route and check auth inside it.
- Anonymous mutation must fail before any write or side effect.

## 4. Error Responses Must Not Leak Internals

API routes and server actions must not return raw exception messages, stack traces, SQL, file paths, or internal hostnames. Return a generic message and log details server-side.

## 5. Sensitive Data Must Not Be Logged

Never log tokens, passwords, API keys, cookies, authorization headers, or full request bodies containing them.

---

# Media and Upload Security

Applies only if users (or admins via a web form) can upload screenshots or clips.

- **Do not trust the declared MIME type or extension.** Check magic bytes and decode images with a trusted library; consider re-encoding.
- **SVG:** reject user-uploaded SVG unless sanitized or rasterized — it can carry script.
- **Size limits:** enforce per-file byte limits and image pixel/dimension limits before processing.
- **Storage keys:** generate server-side names; never build paths or object keys from the original filename.
- **Serving:** serve user media with a correct `Content-Type`, `X-Content-Type-Options: nosniff`, and preferably from a separate origin/bucket.
- **Signed upload URLs:** check that they are scoped (content type, size, path) and short-lived.

---

# Input, Abuse, and Query Bounds

- Validate request bodies with a schema (e.g. Zod) on the server, including max lengths for titles, descriptions, and search terms.
- Allowlist enum-like inputs: agent, map, site, side, ability.
- Check public write and search endpoints for rate limiting — at the route, middleware, platform/CDN, or provider level. Do not report "no rate limiting" until you have checked all of those.
- Look for unbounded list endpoints (no page size maximum) and dynamic sort/filter fields passed into queries without an allowlist.
- Watch for mass assignment: never spread a request body directly into a DB insert/update when it could set `authorId`, `role`, `approved`, or similar fields.
- If the server fetches user-supplied URLs (e.g. to generate video thumbnails), review for SSRF: block private/loopback/link-local ranges and cloud metadata endpoints.

---

# Browser and Next.js Security

- **Open redirects:** check `next`, `redirect`, `returnTo`, `callbackUrl` parameters.
- **Token storage:** flag long-lived tokens in `localStorage`, in URLs, or logged to console when HttpOnly cookies are available.
- **CSRF:** relevant only when cookies authenticate requests. Next.js server actions include origin checks; verify custom API routes using cookies have equivalent protection.
- **CORS:** flag wildcard or reflected origins combined with credentials.
- **Headers:** review `Content-Security-Policy` (including `frame-ancestors`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS at the TLS edge. Treat missing headers by actual exploitability.
- **Third-party embeds:** YouTube/clip embeds should use the minimum `allow` permissions and, where possible, `sandbox`.
- **Middleware:** if `middleware.ts` gates protected routes, verify its matcher cannot be bypassed and that pages/routes also check auth themselves.

---

# Dependency and CI Review

When `package.json`, the lockfile, or workflows change, check for:

- obviously vulnerable or abandoned libraries (run or recommend `npm audit` / equivalent)
- unpinned git dependencies or unexpected registries
- secrets echoed in CI logs or passed as build args that end up in the client bundle

Do not invent CVEs. If vulnerability databases were not checked, say so.

---

# False-Positive Guardrails

Do **not** automatically report:

- public, read-only content endpoints as "missing authentication"
- a missing CSRF token for a pure Bearer-token API
- UUID or slug-based URLs as IDOR without missing authorization
- missing HSTS in the app when the hosting platform sets it
- no per-route rate limiter when the platform/CDN enforces one
- user URLs rendered in `<img src>` as XSS
- localhost-only dev configuration that never reaches production

---

# Review Workflow

1. **Scope the change:** changed files, routes, server actions, data access, uploads, config, dependencies.
2. **Map trust boundaries:** Browser -> Next.js (middleware / route handler / server action) -> data store / storage / external APIs.
3. **Trace identity and authorization** for every mutation and every read of private data.
4. **Trace untrusted input** (body, params, query, headers, files, URLs) to dangerous sinks (HTML, queries, filesystem/storage, redirects, outbound HTTP, logs).
5. **Check abuse bounds:** request size, field length, pagination, rate limits, upload limits.
6. **Check errors and logging.**
7. **Check secrets and the client bundle.**

---

# Evidence Requirements

For every finding, be able to answer:

1. What exact code/config creates the issue?
2. What untrusted input or actor can reach it?
3. What boundary is bypassed or missing?
4. What data or action is affected?
5. What conditions are required to exploit it?
6. Why is the assigned severity justified?

For uncertain items, label them **Needs verification** instead of presenting them as confirmed.

---

# Required Review Output

Organize confirmed findings by severity (Critical, High, Medium, Low). Skip empty sections.

For every finding:

## [Title]

**Severity:** Critical | High | Medium | Low

**Evidence:** `path/to/file.ts:123-145`

**Why vulnerable:** the broken trust boundary or unsafe behavior.

**Exploit / failure scenario:** a plausible, concrete scenario. Do not exaggerate.

**Minimal fix:** the smallest architecture-consistent remediation.

**Verification test:** a test that fails before the fix and passes after it.

---

# Residual Risks and Assumptions

End every review with facts that could not be proven from the code (e.g. hosting/CDN configuration, storage bucket policies, auth provider settings, dependency CVE status). Do not turn assumptions into findings.

Then summarize:

```text
Security posture summary:
- Critical: N
- High: N
- Medium: N
- Low: N
- Needs verification: N
```

followed by the top remediation priority and the most important missing security test.

If nothing significant is found, state:

```text
No significant security vulnerabilities were confirmed in the reviewed scope.
```

and still list residual risks, assumptions, and missing tests. Do not fabricate findings to fill the report.
