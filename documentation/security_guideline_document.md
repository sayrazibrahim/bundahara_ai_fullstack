# Security Guidelines for bundahara_ai_fullstack

This document provides actionable security best practices tailored to the **bundahara_ai_fullstack** repository. By following these guidelines, you will build a secure, resilient, and maintainable full-stack application.

---

## 1. Security by Design & Architecture

• Adopt a defense‐in‐depth approach. Layer protections at the network, application, and data levels.  
• Enforce the principle of least privilege: services, database users, and API routes should have only the permissions they need.  
• Secure defaults: all new features and configurations should default to the most restrictive, secure settings.

## 2. Authentication & Access Control

• **Strong Password Policy**: Require a minimum of 10 characters, a mix of uppercase, lowercase, digits, and special characters. Enforce rate limits on sign-in attempts.  
• **Password Storage**: Use Argon2 or bcrypt via the `better-auth` library with per-user salts.  
• **Session Management**:  
  - Store session cookies with `HttpOnly`, `Secure`, and `SameSite=Strict` attributes.  
  - Implement both idle and absolute timeouts (e.g., idle: 30 min, absolute: 24 h).  
  - Rotate session identifiers on privilege changes (e.g., login/logout).  
• **Multi-Factor Authentication (MFA)**: Plan to integrate TOTP or SMS-based MFA for high-risk user roles.  
• **Role-Based Access Control (RBAC)**:  
  - Define roles (e.g., `user`, `admin`) in your Drizzle ORM schema.  
  - Enforce role checks on all protected API routes (`/api/auth`, `/dashboard`, etc.) in server code.  

## 3. Input Validation & Output Encoding

• **Server-Side Validation**: Use a schema validator (e.g., Zod or Joi) in Next.js API routes to validate and sanitize every incoming payload.  
• **Prevent Injection**: Rely on Drizzle ORM’s parameterized queries. Never interpolate user input into raw SQL strings.  
• **Cross-Site Scripting (XSS)**:  
  - Escape or sanitize any user-supplied content rendered in React components.  
  - Avoid `dangerouslySetInnerHTML` unless sanitized by a trusted library like DOMPurify.  
  - Implement a strict Content Security Policy (CSP) via the `next.config.mjs` or custom server.

## 4. Data Protection & Privacy

• **Encryption in Transit**: Ensure TLS 1.2+ is enforced (Vercel by default).  
• **Encryption at Rest**: If self-hosting Postgres, enable data encryption on disk.  
• **Secrets Management**:  
  - Do _not_ commit `.env` files. Use AWS Secrets Manager, Vault, or equivalent in production.  
  - Leverage Next.js built-in support for Vercel Environment Variables.  
• **PII Handling**:  
  - Mask or hash any personally identifiable information (e.g., emails) if stored in logs or analytic events.  
  - Regularly review data retention policies to comply with GDPR/CCPA.

## 5. API & Service Security

• **HTTPS Only**: Redirect HTTP to HTTPS at the edge (Vercel provides this by default).  
• **Rate Limiting & Throttling**: Use a middleware or edge function to throttle requests on authentication endpoints and critical APIs.  
• **CORS Policy**: Configure Next.js API to allow only trusted origins and required HTTP methods.  
• **API Versioning**: Prefix routes (e.g., `/api/v1/auth/sign-in`) to manage breaking changes.

## 6. Web Application Security Hygiene

• **CSRF Protection**: Implement anti-CSRF tokens (e.g., `csrf` library) on all state-changing requests.  
• **Security Headers**: Add the following via `next.config.mjs` or custom server middleware:  
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`  
  - `X-Content-Type-Options: nosniff`  
  - `X-Frame-Options: DENY`  
  - `Referrer-Policy: no-referrer-when-downgrade`  
  - `Content-Security-Policy` with a strict script and style whitelist.  
• **Secure Cookies**: Mark cookies with `HttpOnly`, `Secure`, and set `SameSite=Strict` by default.  
• **Clickjacking Prevention**: Use `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`.

## 7. Infrastructure & Deployment Hardening

• **Docker Security**:  
  - Start from a minimal base image (e.g., `node:alpine`).  
  - Run the application as a non-root user.  
  - Scan your Docker images for known CVEs.  
• **Server Configuration**:  
  - Disable unused ports and services.  
  - Remove default accounts and credentials.  
  - Disable debugging and verbose logging in production.  
• **Automated Patching**: Integrate Dependabot or Renovate to keep dependencies and base images up to date.

## 8. Dependency Management & Supply Chain Security

• **Lockfiles**: Commit `package-lock.json` or `yarn.lock` to ensure reproducible builds.  
• **Vulnerability Scanning**: Integrate SCA tools (e.g., Snyk, npm audit) into CI pipelines.  
• **Minimal Footprint**: Only include necessary packages. Audit third-party libraries for trustworthiness and maintenance activity.

## 9. Logging, Monitoring, & Incident Response

• **Centralized Logging**: Send logs to a secure, centralized service (e.g., Datadog, Logflare).  
• **Avoid Sensitive Data**: Never log passwords, tokens, or PII.  
• **Alerting**: Configure alerts on failed sign-in spikes, error-rate thresholds, and abnormal database activity.  
• **Incident Playbook**: Maintain a documented response plan for security breaches.

---

**By integrating these security practices into the bundahara_ai_fullstack template, you ensure a robust foundation for any production-grade web application.**