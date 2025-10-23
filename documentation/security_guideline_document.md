# Security Guidelines for monogym-fullstack-saas

This document establishes security best practices tailored to the **monogym-fullstack-saas** repository. By embedding these principles across design, implementation, and deployment phases, we ensure a robust, maintainable, and secure foundation for the MonoGym application.

---

## 1. Security by Design & Secure Defaults

- **Threat Modeling Early:** Identify potential risks (e.g., unauthorized data access, injection attacks, misconfigured endpoints) during design to guide architecture decisions.
- **Secure Defaults:** All features (authentication, database connections, CORS policies) must ship with the most restrictive settings and be relaxed only when explicitly required.
- **Defense in Depth:** Layer security controls—client-side validation plus server-side checks, database permissions plus application authorization, network controls plus code-level safeguards.
- **Fail Securely:** On any error (database timeouts, JWT validation failures), return generic error messages (e.g., “Operation failed”) and avoid leaking stack traces or sensitive details.

---

## 2. Authentication & Access Control

### 2.1. Strong Authentication

- Use **Better Auth** with secure credential storage:
  - Enforce password complexity (≥ 10 characters, uppercase, lowercase, digits, symbols).
  - Store passwords using **Argon2** or **bcrypt** with per-user salts.
  - Implement exponential back-off or CAPTCHA after repeated failed login attempts.
- Consider Multi-Factor Authentication (MFA) for Gym Owner and Super Admin roles.

### 2.2. JSON Web Tokens (JWT)

- Sign JWTs with a robust algorithm (e.g., HS256 or RS256); never allow `"alg": "none"`.
- Validate `exp`, `iat`, `iss`, and `aud` claims.
- Store JWT secrets in a secure vault (e.g., AWS Secrets Manager) and rotate regularly.
- Use short-lived access tokens (e.g., 15 minutes) and refresh tokens with strict revocation mechanisms.

### 2.3. Role-Based Access Control (RBAC)

- Extend the user schema with a `role` field: `SuperAdmin`, `GymOwner`, `Staff`, `Trainer`, `Member`.
- Enforce server-side access control in Next.js Middleware (`/middleware.ts`) and API routes:
  ```ts
  import { NextResponse } from 'next/server';
  import type { NextRequest } from 'next/server';

  export function middleware(req: NextRequest) {
    const token = req.cookies.get('AUTH_TOKEN')?.value;
    const user = verifyJwt(token);
    if (!user) return NextResponse.redirect('/login');
    const isAuthorized = checkRole(user.role, req.nextUrl.pathname);
    if (!isAuthorized) return NextResponse.redirect('/unauthorized');
    return NextResponse.next();
  }
  ```
- Define a mapping of routes to minimum roles and verify on every request.

---

## 3. Input Handling & Processing

- **Server-Side Validation:** Use `Zod` or `Yup` schemas in API route handlers to validate all incoming JSON payloads.
- **Prevent Injection:** Interact with PostgreSQL exclusively via **Drizzle ORM** or parameterized queries. Never concatenate user input into SQL strings.
- **Sanitize Outputs:** For any HTML or Markdown rendering, apply context-aware encoding (e.g., React’s default JSX escaping).
- **File Uploads:** If implemented, validate file type, size, and MIME. Store outside the webroot (e.g., in S3 with restrictive bucket policies) and scan for malware.
- **Safe Redirects:** Maintain an allow-list of permitted URLs when using `router.push(redirectUrl)`.

---

## 4. Data Protection & Privacy

- **TLS Everywhere:** Enforce HTTPS through Vercel’s TLS configuration. Redirect HTTP to HTTPS at the edge.
- **Encrypt at Rest:** Enable PostgreSQL full-disk encryption or use managed services with encryption-by-default.
- **Sensitive Fields:** Hash or encrypt PII (e.g., birthdate, health data) using AES-256. Never log raw PII.
- **Secure Secrets Management:** Leverage environment variables only for non-critical configs. Store keys and credentials in a secrets manager.
- **Data Retention Policies:** Purge stale data (e.g., expired memberships) per GDPR/CCPA requirements. Provide a mechanism for account deletion.

---

## 5. API & Service Security

- **Rate Limiting & Throttling:** Use middleware (e.g., `@upstash/ratelimit`) to cap requests per IP or user (e.g., 100 requests/minute) and protect against brute-force and DDoS.
- **CORS Policy:** Restrict origins in `next.config.js`:
  ```js
  module.exports = {
    async headers() {
      return [{
        source: '/api/:path*',
        headers: [ { key: 'Access-Control-Allow-Origin', value: 'https://your-monogym-domain.com' } ]
      }];
    }
  };
  ```
- **Least Privilege for Service Accounts:** Database user should only have permissions for required tables and operations (e.g., no superuser in production).
- **API Versioning:** Namespace API routes under `/api/v1/` to allow backward-compatible changes.
- **Use Correct HTTP Methods:** GET for reads, POST for resource creation, PUT/PATCH for updates, DELETE for deletions. Return appropriate status codes.

---

## 6. Web Application Security Hygiene

- **Security Headers:** Set globally via Next.js headers:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `Content-Security-Policy`: restrict scripts, styles, and frames to trusted sources.
  - `Referrer-Policy: no-referrer-when-downgrade`
  - `X-Frame-Options: DENY`
- **CSRF Protection:** For state-changing operations, integrate anti-CSRF tokens (e.g., `next-csrf` library) or leverage SameSite cookies (`SameSite=Strict`).
- **Secure Cookies:** All cookies set with `Secure`, `HttpOnly`, `SameSite=Strict` flags.
- **Subresource Integrity (SRI):** When loading external scripts/styles, include integrity hashes.

---

## 7. Infrastructure & Configuration Management

- **Harden Docker Images:**
  - Use minimal base images (e.g., `node:alpine`).
  - Run processes as a non-root user.
  - Remove unnecessary packages and disable debugging tools in production.
- **CI/CD Pipeline Security:**
  - Store deployment credentials in your CI provider’s secure vault.
  - Scan container images for vulnerabilities (e.g., using Trivy).
  - Automate rollbacks on failed deployments.
- **Network Controls:** Only expose ports 80/443. Block internal database ports from the public internet.
- **Keep Dependencies & OS Updated:** Schedule monthly dependency audits and patch OS images regularly.

---

## 8. Dependency Management

- **Lockfiles:** Commit `package-lock.json` to ensure reproducible builds.
- **Vulnerability Scanning:** Integrate GitHub Dependabot or Snyk to detect and fix known CVEs.
- **Minimal Footprint:** Remove unused libraries; prefer built-in Next.js features over heavy packages.
- **Review Third-Party Components:** Vet shadcn/ui components and other libraries for active maintenance and community trust.

---

## 9. Testing & Auditing

- **Automated Security Tests:** Include tests for authentication flows, RBAC enforcement, input validation, and rate limiting.
- **Penetration Testing:** Perform periodic pentests on staging environments.
- **Logging & Monitoring:** Log authentication events, error rates, and suspicious activity to a centralized SIEM. Ensure logs do not contain sensitive data.
- **Access Reviews:** Quarterly audit of user roles and permissions to detect privilege creep.

---

By rigorously applying these guidelines, the **monogym-fullstack-saas** codebase will uphold industry-standard security practices, protect member and business data, and support MonoGym’s goals for reliability and compliance.
