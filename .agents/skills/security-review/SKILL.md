---
name: security-review
description: "Review Navio code for exploitable security risks across the Next.js client, API gateway, Java 25 Spring Boot services, Keycloak/JWT authentication, authorization and ownership enforcement, file/media handling, secrets, validation, logging, event flows, deployment boundaries, and API contract security."
---
# Navio Security Review Skill

## Purpose

Use this skill when reviewing Navio for:

- security vulnerabilities
- authentication or authorization problems
- API hardening
- production-readiness
- infrastructure or deployment security
- file upload security
- JWT / Keycloak integration
- ownership enforcement
- role enforcement
- secrets exposure
- logging or error leakage
- rate limiting / abuse protection
- event security
- OpenAPI security drift

The goal is to find **evidence-backed, plausibly exploitable issues** while minimizing false positives.

Do not report a vulnerability only because a security mechanism is absent from one file. Trace the actual request, deployment, and trust path first.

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
5. Do not invent Navio conventions that do not exist.
6. Do not report framework defaults as vulnerable without verifying how Navio configures them.
7. Do not treat an internal implementation detail as externally exploitable unless an attacker can realistically reach it.
8. Do not downgrade broken access control because an endpoint is “hard to discover.”
9. Prefer minimal remediation that fits the existing architecture.
10. Every Critical or High finding must include a plausible exploit path.

---

# Severity Guide

## Critical

Use when exploitation can realistically cause one or more of:

- account takeover
- authentication bypass
- arbitrary privilege escalation
- cross-tenant / cross-user access at scale
- remote code execution
- credential or signing-key compromise
- unrestricted backend exposure that bypasses the primary trust boundary
- arbitrary file execution or equivalent severe impact

## High

Use when exploitation can realistically cause:

- broken object-level authorization
- moderator/admin privilege abuse
- stored XSS affecting authenticated users
- sensitive credential disclosure
- unrestricted destructive actions
- serious SSRF
- arbitrary file read/write
- major abuse of an authenticated security boundary

## Medium

Use for:

- meaningful defense-in-depth failures
- limited information disclosure
- insufficient abuse controls
- unsafe upload behavior requiring additional conditions
- weak invite/token entropy with realistic brute-force feasibility
- large-request or unbounded-query DoS conditions
- insecure logging with material privacy/security impact
- security contract drift likely to cause implementation mistakes

## Low

Use for:

- minor information exposure
- hardening opportunities
- weak validation with limited security impact
- missing security headers when TLS and browser protections otherwise remain intact
- non-exploitable misconfigurations worth fixing

Do not inflate severity merely because a topic sounds security-sensitive.

---

# Navio Security Invariants

These are architecture-specific rules that must be enforced.

## 1. Gateway Identity Propagation Is Load-Bearing

`IdentityPropagationFilter` in `api-gateway` must:

1. strip any client-supplied identity headers unconditionally
2. perform stripping before downstream forwarding
3. derive `X-User-Id` only from the already validated JWT identity
4. never allow a route, filter ordering change, alternate path, or bypass to preserve a user-supplied identity header

Any change that makes header stripping conditional, reorders the filter unsafely, or introduces a bypass is **Critical**.

Threat model:

```bash
curl -H "X-User-Id: <victim-uuid>" ...
```

must never allow impersonation.

Verification must include gateway routing/filter order and downstream assumptions.

---

## 2. Backend Services Must Not Be Publicly Reachable

Production service instances should only be reachable through the intended trusted network path.

Flag deployment changes that:

- publish backend service ports directly to the public host
- expose a Spring Boot service through NGINX/Caddy directly while bypassing the gateway
- create an alternate ingress path that skips gateway security controls
- bind a service to a public interface in a deployment where the port is externally reachable

Do **not** automatically report `server.address=0.0.0.0` as a vulnerability.

`0.0.0.0` is only security-relevant when network or container configuration makes the service reachable by an untrusted party.

---

## 3. JWT / Keycloak Validation

Public APIs use `/v1/...` with Keycloak Bearer JWT authentication.

Check that protected services validate:

- signature
- issuer
- token validity period
- expected token type where applicable
- expected audience/resource where Navio config requires it

`user-management-service` derives identity from the JWT subject and ignores `X-User-Id`.

Treat this as the preferred defense-in-depth pattern.

Flag a service that relies entirely on `X-User-Id` when it can independently validate the bearer token.

Do not invent a shared `JWT_SECRET` requirement for Keycloak asymmetric JWT validation.

Only report a missing JWT secret if Navio actually uses HMAC-signed JWTs or custom token signing somewhere.

---

## 4. Ownership Enforcement Must Be in the Service Layer

Resource ownership must not depend solely on:

- hidden UI controls
- controller filtering
- client-supplied IDs
- repository lookup by resource ID alone

Look for service methods such as:

```java
getById(UUID resourceId)
delete(UUID resourceId)
update(UUID resourceId, ...)
```

where an actor/user identity should also be required.

Preferred pattern:

```java
delete(UUID actorId, UUID resourceId)
```

and the service verifies ownership or an authorized role before mutation.

A controller fetching or mutating by resource ID alone is strong evidence of broken access control.

Verify that the actor ID is not merely passed through but is actually checked.

---

## 5. Role-Sensitive Operations Require Explicit Authorization

Moderator/admin/group-role actions must enforce the required role in trusted backend code.

Examples include:

- inviting members
- removing members
- deleting another member's content
- changing group settings
- promoting/demoting roles
- removing admins
- deleting a group
- accessing moderation data

Authentication alone is insufficient.

Also check privilege hierarchy rules:

- can an admin remove another admin?
- can a moderator promote itself?
- can the last owner/admin be removed?
- can a lower role assign a higher role?
- can a user alter their own membership record to escalate privileges?

Only report these when the product's intended role model requires the restriction.

---

## 6. Anonymous Mutation Must Fail Before Business Logic

Guest-readable endpoints may exist.

Anonymous mutation must:

- return `401` or the intended auth failure
- not call the application/service layer
- not write to the database
- not enqueue/publish events
- not create side effects

Require or recommend a test proving this.

---

## 7. Secrets Must Never Be Hardcoded or Publicly Bundled

Check:

- Java source
- TypeScript/JavaScript source
- tests
- fixtures
- `.env*`
- Dockerfiles
- Compose
- Helm/Kubernetes
- GitHub Actions
- CI/CD logs
- committed YAML/properties files

Flag:

- API keys
- passwords
- private tokens
- OAuth client secrets
- database passwords
- signing keys
- push-provider credentials
- cloud credentials

### Next.js Public Environment Variables

Anything under:

```text
NEXT_PUBLIC_*
```

must be treated as public browser-readable data.

Build args in `deploy-backend.yml` or image build configuration can be inlined into the published browser bundle.

A private/server key placed in `NEXT_PUBLIC_*` is **Critical** when that key grants privileged access.

Public client identifiers or referrer-restricted browser keys are not automatically vulnerabilities.

---

## 8. Error Responses Must Not Leak Internals

Navio uses the shared `ErrorResponse` model:

```json
{
  "timestamp": "...",
  "status": 500,
  "message": "...",
  "error": "...",
  "validationErrors": []
}
```

Catch-all `5xx` handlers must not return raw internal exception text.

This pattern is a live issue and must be flagged wherever found:

```java
ex.getMessage()
```

inside a generic `5xx` response body.

Potential leaked details include:

- SQL
- table/column names
- filesystem paths
- internal hostnames
- service names
- credentials embedded in upstream errors
- stack or framework information
- internal IDs and implementation details

Use a generic public message and log the detailed exception server-side.

---

## 9. Sensitive Data Must Not Be Logged

Never log:

- bearer tokens
- access tokens
- refresh tokens
- passwords
- API keys
- cookies/session values
- authorization headers
- private signing material
- full request bodies containing sensitive values

Also inspect whether logs unnecessarily contain:

- email addresses
- phone numbers
- IP addresses
- invitation tokens
- password reset tokens
- push notification tokens
- private profile data

IP addresses and email addresses are not automatically a vulnerability.

Report them when logging is unnecessary, excessive, broadly accessible, retained too long, or conflicts with Navio privacy/security requirements.

---

## 10. Event Flows Must Use the Transactional Outbox

Business logic must not publish directly to Kafka when consistency requires the established Transactional Outbox pattern.

Look for:

```java
kafkaTemplate.send(...)
producer.send(...)
```

inside transactional business logic.

Flag direct publication when it can create:

- DB commit without event
- event publication without DB commit
- inconsistent cross-service state
- duplicate side effects without deduplication

Also review:

- event IDs
- idempotency/deduplication
- retry behavior
- poison-message handling
- consumer authorization assumptions

---

## 11. No Cross-Service Data Ownership Violations

Flag:

- cross-schema joins between services
- direct reads from another service's private database tables
- importing another service's internal persistence/entity DTOs as a contract
- bypassing the owning service's API/event boundary

Shared public contract/event models are acceptable when intentionally designed for that purpose.

---

## 12. OpenAPI Must Match Security Reality

`docs/api/Navio Open API.yaml` must reflect changed endpoint security.

Verify:

- authentication requirement
- anonymous endpoints
- roles/permissions
- path and method
- request constraints
- response models
- `401`
- `403`
- `404` behavior where ownership hiding is intended
- validation errors
- shared `ErrorResponse`

Report implementation/documentation security drift when it could cause clients, reviewers, or future developers to make unsafe assumptions.

---

# Additional Security Areas To Verify

The following checks incorporate the additional risks requested for Navio.

They are **review checks**, not automatic findings.

---

# File and Media Upload Security

## Unsafe SVG Uploads

If Navio accepts SVG uploads, determine whether attacker-controlled SVG content can be rendered in a browser.

SVG can contain active content and external references.

Potential impact:

- stored XSS
- credential/session abuse
- phishing inside the trusted origin
- unexpected external requests

Flag as High when:

1. untrusted SVG is accepted
2. it is served from a trusted application origin
3. browser execution is possible
4. no sanitization or forced-download isolation exists

Preferred fixes:

- disallow SVG for user uploads unless required
- sanitize using a proven SVG sanitizer
- rasterize uploads server-side
- serve user media from an isolated origin with restrictive headers
- use `Content-Disposition: attachment` where appropriate

Verification test:

Upload an SVG containing harmless script/event-handler proof-of-concept and verify it never executes when viewed.

---

## MIME Type Must Not Be Trusted by Itself

Never rely only on client-provided:

```text
Content-Type
```

or a multipart MIME declaration.

For Java/Spring, inspect:

- `MultipartFile.getContentType()`
- extension-only allowlists
- upload controller checks

For Node/Next tooling, inspect equivalents such as upload middleware MIME filters.

A malicious client can label arbitrary bytes as:

```text
image/jpeg
```

Verification should compare:

- extension
- declared MIME
- detected file signature / magic bytes
- decoded image validity

---

## Uploaded File Content Must Be Validated

For image uploads, verify the file can actually be decoded as the intended format.

Recommended approach:

1. enforce maximum bytes before full processing
2. inspect magic bytes
3. decode using a trusted image library
4. optionally re-encode the image before storage
5. reject polyglot or unsupported formats where practical

Do not treat filename extension as proof of format.

---

## Browser Content Sniffing

When user-controlled files are served inline, inspect response headers.

Recommended hardening:

```http
X-Content-Type-Options: nosniff
```

Also verify the actual `Content-Type` is correct.

For dangerous file classes, prefer attachment download or isolated media origin.

Do not report browser sniffing as exploitable Stored XSS unless the file is actually served in a context where browser execution can occur.

---

## File Upload Path Traversal and Overwrite

Check whether original filenames influence filesystem or object-storage keys.

Flag unsafe construction such as:

```java
uploadRoot.resolve(file.getOriginalFilename())
```

without safe normalization and generated server-side names.

Check for:

- `../`
- absolute paths
- Unicode/path separator tricks
- overwrite of existing files
- predictable filenames
- executable upload directories

---

## File Size and Image Bombs

Verify:

- multipart size limit
- per-file size limit
- decompression/decoded dimension limits
- image pixel count limits where relevant

Small compressed image files can expand into very large decoded images.

---

# Rate Limiting and Abuse Controls

Review whether sensitive or expensive operations have appropriate abuse controls.

High-value candidates:

- login-related endpoints controlled by Navio
- registration
- password reset initiation
- email/username availability checks
- invitation redemption
- invitation generation
- search
- public write endpoints
- file uploads
- expensive AI/external API calls
- notification sends
- group joins
- account recovery
- resource-heavy exports

Possible risks:

- brute force
- account enumeration
- spam
- invite-code guessing
- resource exhaustion
- API abuse

Do not report “no rate limiting” merely because an individual Spring controller lacks a rate limiter.

First check whether rate limiting exists at:

- gateway
- reverse proxy
- CDN/WAF
- identity provider
- service

A missing per-service limiter is not automatically a finding if the trusted gateway reliably enforces it.

---

# Request Size and Input Length Limits

## JSON Body Limits

Review:

- gateway request limits
- reverse proxy limits
- Spring/Tomcat limits
- multipart limits
- endpoint-specific payload constraints

A ~50 MB JSON limit may be excessive for ordinary API endpoints.

Report when the accepted size is materially larger than required and creates a realistic resource-exhaustion risk.

Prefer endpoint-appropriate limits rather than one very large global limit.

---

## Input Length Constraints

For fields such as:

- display name
- username
- email
- group name
- habit title
- descriptions
- comments
- search terms
- URLs
- invite labels

verify server-side constraints such as:

```java
@Size(max = ...)
@Column(length = ...)
```

or equivalent domain validation.

Consider both:

- security/resource impact
- database truncation/integrity behavior

Do not classify every missing max length as a vulnerability.

Escalate when the endpoint permits realistically abusive or expensive values.

---

# URL Validation and External Resource Safety

## Profile Picture / `photoURL`

If users can set arbitrary `photoURL` values, determine exactly how the value is used.

Risks differ by sink.

### Frontend Image Sink

If only used as:

```html
<img src="...">
```

this is not automatically XSS.

Modern browsers do not normally execute `javascript:` in an `<img src>` context.

Still validate expected URL schemes and origins as appropriate.

### HTML Injection Sink

Flag XSS only when untrusted URL/data reaches dangerous sinks such as:

- `dangerouslySetInnerHTML`
- raw HTML templates
- scriptable attributes
- unsanitized markdown/HTML renderers

### Server-Side Fetch Sink

If the backend fetches `photoURL`, review for SSRF.

Block or restrict:

- localhost
- loopback
- RFC1918/private ranges
- link-local
- cloud metadata endpoints
- internal DNS targets
- non-HTTP schemes

when user-controlled remote fetches are supported.

---

# Invite Code Security

Evaluate invite-code security using evidence.

Review:

- generation method
- cryptographic randomness
- alphabet size
- code length
- effective entropy
- expiration
- one-time vs reusable
- brute-force rate limits
- lockout/backoff
- group-discovery side channels

Do not report “weak entropy” without estimating the actual search space.

For a code with alphabet size `A` and length `L`:

```text
entropy ≈ L × log2(A)
```

Then consider online guess rate and expiry.

Flag when realistic guessing can discover valid groups or memberships.

---

# Authorization Checks for Group Features

## Group Habit Deletion

Verify whether:

- any member may delete any group habit by design
- only the habit creator may delete it
- moderators/admins may delete it
- role hierarchy is enforced

If the intended policy is creator/admin-only but ordinary members can delete arbitrary habits, report broken access control.

Suggested test:

1. User A creates habit
2. User B joins group as ordinary member
3. User B attempts deletion
4. expect `403` or intended denial
5. verify habit remains

---

## Group Invitations

Verify invitation creation permissions.

If policy requires moderator/admin/owner privileges, ordinary authenticated members must not be able to invite users.

Suggested test:

- ordinary member → invite → denied
- moderator/admin → invite → allowed
- outsider → invite → denied

---

## Admin-on-Admin Actions

Do not automatically report “admins can remove admins.”

First establish the intended role model.

Check for safeguards such as:

- only owner can remove admins
- cannot remove final owner/admin
- actor cannot assign a role above its own privilege
- actor cannot demote protected system owner
- self-demotion/removal rules are explicit

Report only when the observed behavior violates intended privilege hierarchy or enables takeover.

---

# Authentication Configuration Safety

## JWT Secret / Key Configuration

Navio primarily uses Keycloak.

Therefore:

- do not assume `JWT_SECRET` is required
- inspect the configured JWT algorithm and validation mechanism

For custom HMAC JWT code, verify startup fails closed when signing material is absent or weak.

For Keycloak/asymmetric JWT validation, verify the service fails closed if issuer/JWK configuration is missing or invalid.

Never allow code to silently:

- skip signature verification
- accept `alg=none`
- use an empty signing key
- fall back to a development key in production

---

# Credential and Token Exposure

Inspect source and config for:

- FCM/APNs tokens
- API tokens
- service account keys
- webhook secrets
- test bearer tokens
- reset tokens
- long-lived personal access tokens
- hardcoded authorization headers

A push-device token is not always equivalent to an API authorization token.

Determine what capability the token grants.

Report as credential exposure when possession allows unauthorized use of a privileged or protected service.

---

# Email Validation

Do not use only:

```text
contains("@")
```

as email validation if a real email address is required.

Prefer a standard server-side validator and normalize consistently.

Security severity is usually Low unless malformed emails enable:

- account confusion
- duplicate-account bypass
- verification bypass
- injection into downstream mail systems

Do not claim weak email syntax validation is High risk by itself.

---

# Pagination and Query Limits

Review list/search endpoints for:

- unbounded `findAll()`
- missing `Pageable`
- attacker-controlled page size with no maximum
- unbounded date ranges
- loading full audit/log history
- leaderboards returning all users
- N+1 amplification
- expensive wildcard search

Potential impact:

- memory exhaustion
- DB load
- application-level DoS
- large response amplification

Recommended pattern:

- default page size
- hard maximum page size
- indexed sort fields
- bounded date ranges for logs
- streaming/export path for large legitimate datasets

---

# Audit and Security Log Retention

If application code deletes “logs,” determine what those records actually are.

Do not confuse:

- user activity/history records
- business-domain logs
- security/audit logs
- application log files

Deleting ordinary domain history may be product behavior.

Deleting security/audit evidence can be a security finding if it prevents:

- accountability
- incident investigation
- abuse investigation
- compliance requirements

Review who can trigger deletion and whether deletion itself is audited.

---

# Transport Security

## Plain HTTP on Internal Service Ports

Do not automatically report:

```text
0.0.0.0:3000
```

or an internal Spring Boot HTTP listener as a vulnerability.

Trace deployment.

If TLS terminates at Caddy/NGINX/load balancer and the backend is reachable only on a trusted private/container network, plain HTTP behind the proxy may be an accepted architecture.

Report a transport issue when:

- an untrusted client can directly reach the plaintext backend
- gateway/proxy bypass exposes Bearer tokens over HTTP
- network segmentation is absent
- public ingress accepts HTTP without redirect/rejection

---

## HTTPS Enforcement

Verify the production edge:

- redirects HTTP to HTTPS or does not expose HTTP
- does not allow sensitive endpoints over plaintext
- preserves correct forwarded-proto handling
- does not create redirect loops or trust arbitrary forwarding headers from the internet

Do not require each Spring service to terminate TLS if the architecture intentionally terminates TLS at the trusted edge.

---

## HSTS

Check HSTS at the TLS-terminating public edge, not only inside the application.

Recommended production header:

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

Add `preload` only if the domain is intentionally prepared for HSTS preload requirements.

Missing HSTS is generally hardening/Low or Medium depending on exposure, not automatically High.

---

## Token Interception Over HTTP

Report only when there is a realistic plaintext route from an untrusted client to an endpoint accepting credentials.

A purely private proxy-to-service HTTP hop is a different threat model from public HTTP.

---

# Browser and Next.js Security

Review the Next.js client for:

## XSS

Look for:

```tsx
dangerouslySetInnerHTML
```

and unsafe HTML/markdown renderers.

Trace whether attacker-controlled data can reach the sink without sanitization.

Also inspect:

- dynamic script injection
- untrusted iframe URLs
- DOM APIs using raw HTML
- unsafe rich-text preview
- SVG rendering

---

## Open Redirects

Inspect redirect parameters such as:

```text
next
redirect
returnTo
callbackUrl
```

Ensure external destinations cannot be injected unless explicitly allowlisted.

---

## Client-Side Authorization Illusions

Do not treat:

```tsx
if (user.role === "admin")
```

or hidden buttons as authorization.

Backend authorization must independently enforce the rule.

---

## Token Storage

Review where access/refresh tokens are stored.

Flag material risks such as:

- persistent access token in `localStorage` where architecture supports safer HttpOnly cookies
- tokens embedded in URLs
- tokens logged to console
- tokens stored in client-readable global state unnecessarily

Take the actual Keycloak integration into account before reporting.

---

## CSRF

Determine whether authentication uses:

- Bearer tokens manually attached to requests
- cookies
- same-site session cookies

Do not report CSRF merely because there is no CSRF token.

CSRF risk primarily applies when browsers automatically attach credentials such as cookies.

---

## CORS

Check:

- production allowed origins
- credential mode
- wildcard origins
- dynamic origin reflection
- preflight behavior

Dangerous pattern:

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
```

or arbitrary origin reflection with credentials.

---

## Security Headers

At the public edge or application layer, review:

- `Content-Security-Policy`
- `X-Content-Type-Options`
- `Referrer-Policy`
- `Permissions-Policy`
- framing protection via CSP `frame-ancestors`
- HSTS at TLS terminator

Treat missing headers according to actual exploitability.

---

# Spring Boot Security Review

Inspect:

- `SecurityFilterChain`
- route matchers
- `permitAll()`
- `authenticated()`
- method security
- role checks
- JWT converters
- issuer configuration
- exception handlers
- CORS
- actuator exposure
- management port
- error pages
- deserialization
- multipart settings

High-risk examples:

```java
.requestMatchers("/v1/**").permitAll()
```

unexpectedly broad public access.

```java
.anyRequest().permitAll()
```

in production.

```java
@PreAuthorize("isAuthenticated()")
```

on an admin-only action.

---

# Internal and Management Endpoints

Do not invent `X-Internal-Auth`.

That convention is not part of Navio unless actual code introduces it.

Instead, identify the **real** protection mechanism used for:

- `/internal/v1/...`
- actuator
- health/admin endpoints
- service-to-service APIs
- maintenance endpoints

Verify they are protected by the architecture actually in use, such as:

- private network reachability
- gateway restrictions
- service JWT
- mTLS
- explicit Spring Security matcher
- another documented mechanism

Report missing protection only with evidence of an actual reachable path.

---

# Injection and Data-Layer Risks

## SQL / JPQL / Native Query Injection

Look for untrusted concatenation:

```java
"SELECT ... " + userInput
```

including dynamic:

- sort columns
- filters
- table names
- native queries
- search expressions

Prepared parameters do not protect identifiers such as column names; allowlist those separately.

---

## Mass Assignment / Overposting

Do not bind persistence entities directly from public request bodies when clients could set sensitive fields.

Watch for attacker-controlled:

- ownerId
- userId
- role
- status
- createdBy
- isAdmin
- moderation fields

Use explicit request DTOs.

---

## UUID / ID Enumeration

UUIDs do not replace authorization.

Every object lookup still requires ownership/permission enforcement.

---

# External Call Security

Review outbound HTTP clients for:

- SSRF
- missing timeouts
- unsafe redirects
- credential forwarding
- TLS verification disabled
- internal host access
- user-controlled headers

Missing timeout/circuit breaker is primarily a resilience issue.

Report it as security only when an attacker can intentionally trigger resource exhaustion or cascading failure.

---

# Secrets and CI/CD Review

Inspect:

- `.github/workflows/*`
- deployment scripts
- Docker build args
- image labels/history
- Compose
- Kubernetes manifests
- Helm values
- environment exports

Watch for:

```yaml
run: echo "${{ secrets.SOMETHING }}"
```

or secrets passed as Docker build args where they remain in image layers/history.

Prefer runtime secrets or BuildKit secret mounts for build-time private credentials.

---

# Dependency and Supply-Chain Review

When dependency files changed, check for:

- obviously vulnerable or abandoned libraries
- unpinned Git dependencies
- unexpected package registries
- install scripts from untrusted packages
- disabled checksum/signature verification
- committed credentials for package registries

Do not invent CVEs without verified evidence.

If external vulnerability databases are unavailable, state that dependency CVE status was not independently verified.

---

# Security Review Workflow

## Step 1 — Scope the Change

Identify:

- changed files
- affected services
- public endpoints
- internal endpoints
- auth code
- file/media paths
- database queries
- event flows
- external API calls
- deployment/configuration changes
- OpenAPI changes

Prefer reviewing the diff first, then trace into surrounding code as necessary.

---

## Step 2 — Build the Trust-Boundary Map

For each affected path, identify:

```text
Browser / Mobile Client
        ↓
Public TLS Edge
        ↓
API Gateway
        ↓
Spring Service
        ↓
Database / Kafka / External API
```

Document any alternate path that bypasses one of these boundaries.

---

## Step 3 — Trace Identity

For every protected endpoint answer:

1. Where is JWT validated?
2. Who is the authenticated actor?
3. Can the client spoof actor identity?
4. Is `X-User-Id` stripped/rebuilt correctly?
5. Does the service independently derive or verify identity?
6. Is actor identity passed to the service layer?
7. Is ownership/role actually checked?

---

## Step 4 — Trace Authorization

For every resource mutation/read involving private data:

```text
request actor
   ↓
controller
   ↓
service method
   ↓
ownership / membership / role check
   ↓
repository mutation/read
```

If the check is missing, bypassable, or performed only after a sensitive action, report it.

---

## Step 5 — Trace Untrusted Input

Check untrusted data entering through:

- JSON
- path parameters
- query parameters
- headers
- multipart files
- URLs
- Kafka events
- external APIs

Trace to dangerous sinks:

- SQL/native query
- filesystem
- HTML
- redirects
- outbound HTTP
- command execution
- logs
- headers
- object storage
- event publication

---

## Step 6 — Check Abuse Bounds

For affected endpoints verify:

- request size
- field length
- pagination
- page-size maximum
- rate limiting
- retry limits
- upload limits
- expensive query bounds
- external-call timeout

---

## Step 7 — Check Error and Logging Behavior

Review:

- `@ControllerAdvice`
- generic exception handlers
- `log.*`
- request/response logging
- auth failure logging
- upstream client errors

Never expose internals in `5xx`.

Never log credentials.

---

## Step 8 — Check Async Consistency

For business events:

- outbox used?
- event written in same DB transaction?
- consumer idempotent?
- retry safe?
- duplicate event safe?
- event payload contains only necessary data?
- schema ownership respected?

---

## Step 9 — Check Deployment Boundary

Review:

- public port mappings
- reverse-proxy routes
- direct service ingress
- TLS termination
- HSTS
- CORS at edge
- trusted proxy headers
- management/actuator exposure

---

## Step 10 — Check OpenAPI Parity

Compare implementation to:

```text
docs/api/Navio Open API.yaml
```

for:

- path
- method
- auth
- roles
- request limits
- response models
- errors

---

# Evidence Requirements

Do not report a finding without enough evidence to answer:

1. What exact code/config creates the issue?
2. What untrusted input or actor can reach it?
3. What security boundary is bypassed or missing?
4. What protected action/data is affected?
5. What conditions are required to exploit it?
6. Why is the assigned severity justified?

For uncertain items, write:

```text
Needs verification
```

instead of presenting the issue as confirmed.

---

# False-Positive Guardrails

Do **not** automatically report any of the following:

- `0.0.0.0` binding without proving external reachability
- internal HTTP behind a trusted TLS proxy
- no Spring-level rate limiter when gateway/CDN enforces one
- missing HSTS in Spring when Caddy/NGINX sets it
- arbitrary `photoURL` as XSS without a dangerous rendering sink
- missing `JWT_SECRET` in Keycloak asymmetric validation
- admin-on-admin actions without knowing intended role rules
- email syntax weakness as a major vulnerability by itself
- logged IP/email as credential leakage
- UUID-based endpoints as IDOR without missing authorization
- absent `X-Internal-Auth`
- absent `X-Correlation-Id`
- missing CSRF token for a pure Authorization Bearer-token API
- SVG support as XSS if it is sanitized/rasterized/isolated safely
- direct service port exposure in local-development-only Compose unless the same setting reaches production

---

# Mandatory Tests To Look For

## Gateway Identity Spoof Test

Attempt to supply:

```text
X-User-Id: victim-id
```

and verify downstream receives only the authenticated JWT user's identity.

---

## Direct Backend Reachability Test

Verify production network policy prevents bypassing gateway controls.

---

## Anonymous Mutation Test

For every guest-readable resource with mutations:

```text
anonymous mutation → 401
service mock → never invoked
DB/event side effects → none
```

---

## Ownership Test

For a resource owned by User A:

```text
User B GET/PUT/PATCH/DELETE → denied
```

Use the product's intended `403` vs `404` policy.

---

## Role Matrix Test

At minimum verify:

```text
outsider
member
moderator
admin
owner
```

against privileged group actions.

---

## Generic 5xx Leakage Test

Force a server exception with a unique internal message.

Verify the response does **not** contain it.

---

## Upload Validation Test

For image uploads try:

- valid JPEG
- valid PNG
- oversized file
- fake JPEG MIME with HTML bytes
- SVG with harmless active-content marker
- malformed image
- path-like filename
- image with extreme dimensions

Expected behavior must be explicit.

---

## Rate-Limit Test

For abuse-sensitive endpoints, verify repeated requests eventually receive the designed throttle response without harming normal users.

---

## Pagination Limit Test

Request:

- missing page size
- very large page size
- negative page
- extreme date range

Verify hard bounds.

---

## Invite Brute-Force Test

Verify invalid invite guesses:

- are rate-limited where needed
- do not reveal excessive group information
- do not distinguish valid/invalid states more than necessary
- cannot be enumerated cheaply

---

## HTTPS / Edge Test

From the public internet path verify:

- HTTP redirects to HTTPS or is unavailable
- HTTPS is valid
- HSTS is present where required
- backend service ports are not publicly reachable

---

# Suggested Security Test Gaps Checklist

Use this checklist in every review and mark each item:

```text
[ ] Gateway identity spoofing
[ ] Direct backend bypass
[ ] JWT invalid signature
[ ] JWT wrong issuer
[ ] Expired JWT
[ ] Anonymous mutation
[ ] Cross-user ownership
[ ] Cross-group ownership
[ ] Member/moderator/admin/owner role matrix
[ ] Admin hierarchy protection
[ ] Generic 5xx redaction
[ ] Secret scanning
[ ] Sensitive-log scanning
[ ] File MIME spoofing
[ ] SVG active content
[ ] File size limit
[ ] Image dimension/decompression limit
[ ] Path traversal filename
[ ] Rate limiting
[ ] Request body size limit
[ ] Input max-length validation
[ ] Pagination maximum
[ ] Invite-code brute force
[ ] CORS
[ ] CSP / browser headers
[ ] Public HTTP rejection/redirect
[ ] HSTS at TLS edge
[ ] Actuator/management exposure
[ ] Open redirect
[ ] SSRF on user-controlled URLs
[ ] SQL/native query injection
[ ] Mass assignment
[ ] Outbox enforcement
[ ] Consumer idempotency
[ ] OpenAPI security parity
```

---

# Required Review Output

Organize confirmed findings by severity:

```text
Critical
High
Medium
Low
```

Do not create an empty severity section unless useful for clarity.

For every finding provide exactly these fields:

## [Title]

**Severity:** Critical | High | Medium | Low

**Evidence:**
`path/to/File.java:123-145`

**Why vulnerable:**
Explain the broken trust boundary or unsafe behavior.

**Exploit / failure scenario:**
Give a plausible, concrete scenario. Do not exaggerate.

**Minimal fix:**
Recommend the smallest architecture-consistent remediation.

**Verification test:**
Describe a test that should fail before the fix and pass after it.

---

# Example Finding

## Client-Supplied Identity Header Can Reach Backend

**Severity:** Critical

**Evidence:**
`api-gateway/src/.../IdentityPropagationFilter.java:41-58`

The filter only removes `X-User-Id` when the JWT already contains a subject. Requests taking another branch preserve a caller-supplied identity header.

**Why vulnerable:**
Downstream services trust `X-User-Id` as the actor identity. Allowing a caller to preserve this value breaks the gateway trust boundary.

**Exploit / failure scenario:**
An authenticated attacker sends:

```http
X-User-Id: <victim-uuid>
```

to a vulnerable route and performs an operation as the victim.

**Minimal fix:**
Remove all client-supplied identity headers unconditionally before any authentication-dependent branch, then inject the authenticated subject after successful JWT validation.

**Verification test:**
Send a request containing a victim `X-User-Id` while authenticated as another account. Assert that the backend receives only the authenticated account ID.

---

# Residual Risks and Assumptions

Every review must end with a section covering facts that could not be proven from the reviewed code.

Examples:

- production ingress configuration not available
- Keycloak realm configuration not reviewed
- WAF/CDN rate limiting unknown
- Caddy HSTS configuration not reviewed
- runtime secrets not visible
- object-storage response headers unknown
- database permissions not reviewed
- Kafka ACLs not reviewed
- dependency CVEs not independently checked

Do not turn assumptions into findings.

---

# Final Security Summary

End with:

```text
Security posture summary:
- Critical: N
- High: N
- Medium: N
- Low: N
- Needs verification: N
```

Then include:

1. the most important remediation priority
2. whether the gateway identity invariant remains intact
3. whether ownership enforcement appears consistent
4. whether secret/error leakage was found
5. the most important missing security test

---

# If No Significant Findings

Explicitly state:

```text
No significant security vulnerabilities were confirmed in the reviewed scope.
```

Still report:

- residual risks
- assumptions
- missing tests
- defense-in-depth improvements

Do not fabricate findings just to populate the report.
