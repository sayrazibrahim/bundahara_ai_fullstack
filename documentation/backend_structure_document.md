# Backend Structure Document for bundahara_ai_fullstack

## 1. Backend Architecture

This project uses a clean, modular backend built on Next.js and TypeScript. It follows a layered architecture: API routes handle incoming requests, authentication logic processes user credentials, and the data layer (Drizzle ORM + PostgreSQL) manages persistence.

Key design elements:

- Layered separation:
  - **Routing Layer**: Next.js App Router and API Routes (`app/api/auth/[...all]/route.ts`) handle HTTP calls.
  - **Auth Layer**: `better-auth` library encapsulates sign-up, sign-in, and session management.
  - **Data Layer**: Drizzle ORM provides type-safe database interactions with PostgreSQL.

Tech stack at a glance:

- Next.js 15 (App Router)
- TypeScript
- Better Auth (authentication)
- Drizzle ORM (database queries)
- PostgreSQL (relational database)

How it supports key goals:

- **Scalability**: Serverless API routes on Vercel scale automatically with demand. Drizzle queries use connection pooling when self-hosted or serverless-friendly adapters.
- **Maintainability**: Strong typing (TypeScript + Drizzle) and a clear folder structure (`app/`, `lib/`, `db/`, `components/`) make it easy to locate and update code.
- **Performance**: Server components and edge caching (via Vercel CDN) reduce latency. Minimal middleware keeps request paths short.

## 2. Database Management

We use PostgreSQL, a proven SQL database, alongside Drizzle ORM for type-safe query building.

- Database type: Relational (SQL)
- System: PostgreSQL (v13+)
- ORM: Drizzle ORM (lightweight, TypeScript-friendly)

Data storage and access:

- Connection is configured in `db/index.ts` using environment variables for credentials.
- Schema definitions live in `db/schema/auth.ts`, mapping tables to TypeScript types.
- Queries use Drizzle’s fluent API, ensuring compile-time checks and reducing runtime errors.

Data practices:

- Use environment files (`.env`, `.env.example`) to manage credentials outside of code.
- Ensure database credentials and secrets are never checked into version control.
- Plan periodic backups and migrations using a tool like `pg-migrate` or Drizzle’s migration system.

## 3. Database Schema

### Human-Readable Description

1. **users**: Stores registered users.
   - `id` (UUID): Primary key.
   - `name` (Text): Full name.
   - `email` (Text): Unique email address.
   - `emailVerified` (Timestamp, nullable): When the email was confirmed.
   - `image` (Text, nullable): URL to user avatar.

2. **accounts**: Links users to external providers (social logins).
   - `id` (UUID): Primary key.
   - `userId` (UUID): References `users.id`.
   - `type` (Text): Account type (e.g., OAuth).
   - `provider` (Text): Provider name (e.g., Google).
   - `providerAccountId` (Text): Unique ID from provider.
   - Token fields (nullable): `refresh_token`, `access_token`, `expires_at`, `token_type`, `scope`, `id_token`, `session_state`.

3. **sessions**: Manages user sessions.
   - `id` (UUID): Primary key.
   - `sessionToken` (Text): Unique session token.
   - `userId` (UUID): References `users.id`.
   - `expires` (Timestamp): When the session expires.

### SQL Schema (PostgreSQL)

```sql
-- users table
table users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  emailVerified TIMESTAMP WITH TIME ZONE,
  image TEXT
);

-- accounts table
table accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  providerAccountId TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, providerAccountId)
);

-- sessions table
table sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sessionToken TEXT NOT NULL UNIQUE,
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires TIMESTAMP WITH TIME ZONE NOT NULL
);
``` 

## 4. API Design and Endpoints

The backend exposes a single consolidated authentication API using Next.js API Routes. It follows a RESTful approach under one catch-all route.

- Path: `/api/auth/[...all]`
- Method grouping:
  - `POST /api/auth/sign-in`: Verify credentials and create a session.
  - `POST /api/auth/sign-up`: Create a new user and session.
  - `POST /api/auth/sign-out`: Destroy the session token.
  - `GET /api/auth/session`: Retrieve current session data.

How it works:

1. Client form submits to a helper (`lib/auth-client.ts`).
2. Helper issues a fetch to the matching REST endpoint.
3. Server handler (`better-auth` configured in `lib/auth.ts`) processes logic:
   - Validates input.
   - Reads/writes to PostgreSQL via Drizzle.
   - Returns JSON with status, user info, or error messages.

This setup keeps frontend code clean (just call the helper) and centralizes all auth logic in one place.

## 5. Hosting Solutions

Primary hosting: **Vercel**

- Zero-configuration deployment for Next.js apps.
- Serverless functions for API routes that scale automatically.
- Built-in global CDN for static assets.

Local and alternative hosting:

- **Docker & Docker Compose**:
  - Runs the Next.js app and PostgreSQL in containers.
  - Ensures reproducible environments for development and testing.
- **Self-hosted**:
  - Can deploy containers on any cloud VM or Kubernetes cluster.
  - PostgreSQL can be managed via RDS (AWS), Cloud SQL (GCP), or self-hosted.

Why we chose Vercel:

- **Reliability**: Automatic scaling, built-in health checks.
- **Cost**: Generous free tier for personal and small-team use.
- **Performance**: Global edge network reduces latency.

## 6. Infrastructure Components

Even though serverless functions abstract away many details, we rely on several components to keep the system responsive:

- **CDN (Vercel Edge)**: Caches static assets and server-rendered pages close to users.
- **Connection Pooling**: For self-hosted setups, use PgBouncer or built-in pooling to manage DB connections.
- **Docker Compose**: In development, orchestrates Next.js, PostgreSQL, and any future services (e.g., Redis).
- **Optional Cache Layer**: Redis can be added for session caching or rate-limiting.

These pieces work together to minimize cold starts, distribute load, and ensure quick data access.

## 7. Security Measures

We follow best practices to protect user data and secure the application:

- **Authentication & Authorization**:
  - `better-auth` handles password hashing, session tokens, and route protection.
  - HTTP-only, Secure cookies store session tokens.
- **Encryption**:
  - TLS is enforced for all external traffic (on Vercel and any self-hosted reverse proxy).
  - Database connections use SSL in production.
- **Environment Variables**:
  - Secrets (DB credentials, `NEXTAUTH_SECRET`) live in environment files or secure vaults.
- **Input Validation & Sanitization**:
  - Server-side checks on all incoming data.
  - ORM parameterization prevents SQL injection.
- **Rate Limiting** (future):
  - Consider adding a rate limiter (e.g., Cloudflare or custom middleware) to throttle authentication attempts.

## 8. Monitoring and Maintenance

To keep the backend healthy and performant:

- **Logging & Metrics**:
  - Vercel Dashboard provides logs for each serverless invocation.
  - Consider integrating Sentry or Logflare for structured error tracking.
- **Performance Monitoring**:
  - Use Vercel Analytics or 3rd-party APMs (Datadog, New Relic) to spot slow endpoints.
- **Database Health**:
  - Set up automated backups and retention policies (e.g., daily dumps).
  - Monitor PostgreSQL metrics (CPU, memory, connections) via a managed service or Prometheus.
- **Maintenance Routine**:
  - Regular dependency updates with automated tools (Dependabot).
  - Scheduled security reviews and vulnerability scans.
  - Documented rollback procedures for quick recovery.

## 9. Conclusion and Overall Backend Summary

This backend leverages modern, serverless-friendly technologies while maintaining the flexibility of a traditional SQL database:

- **Next.js API Routes** and **Better Auth** simplify authentication workflows.
- **Drizzle ORM** and **PostgreSQL** provide type-safe, reliable data storage.
- **Vercel** powers automatic scaling, global distribution, and cost-effective hosting.
- **Docker** ensures a consistent local environment.

Overall, this setup aligns with the project’s goals: a quick-to-boot, secure, and maintainable full-stack template that developers can extend for AI or other feature-rich applications.

Unique strengths include end-to-end TypeScript safety, zero-downtime scaling on Vercel, and a clear separation between auth, routing, and data layers—making future enhancements straightforward and low-risk.