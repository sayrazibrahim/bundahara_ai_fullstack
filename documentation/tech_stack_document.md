# Tech Stack Document for bundahara_ai_fullstack

This document explains, in everyday language, the technology choices behind the `bundahara_ai_fullstack` starter template. It shows how each piece fits together to deliver a modern, secure, and scalable full-stack web application.

## 1. Frontend Technologies

Our frontend is all about speed, consistency, and developer happiness. Here’s what we use and why:

- **Next.js 15 (App Router)**
  - Provides file-based routing so pages map directly to files.
  - Supports server-side rendering (SSR), static site generation (SSG), and incremental static regeneration (ISR) for best performance and SEO.
- **React 18**
  - The foundation for building interactive UIs with components and hooks.
- **TypeScript**
  - Adds type safety across our JavaScript code, catching errors early and improving editor support.
- **Tailwind CSS v4**
  - A utility-first styling framework that speeds up design by using small, reusable CSS classes.
  - Ensures a consistent look without writing custom CSS each time.
- **shadcn/ui (built on Radix UI)**
  - A library of pre-configured, accessible UI components (buttons, inputs, forms, etc.).
  - Customizable out of the box to match your brand and theme.
- **Global CSS & Utility Functions**
  - A single `globals.css` file for base styles.
  - A small `cn` utility to merge Tailwind class names cleanly.
- **Theming with next-themes**
  - Easy dark/light mode toggling.
  - Persists user preferences across sessions.
- **Custom Hooks**
  - For common tasks like detecting mobile screens (`use-mobile.ts`).

These tools combine to give developers type safety, quick styling, consistent UI components, and a smooth theming experience for end users.

## 2. Backend Technologies

On the server side, we focus on simplicity, type safety, and secure data handling:

- **Next.js API Routes**
  - Let us write server-side logic (authentication, data fetching) alongside our pages.
  - No separate server needed—everything lives in the same codebase.
- **Better Auth**
  - A plug-and-play authentication library handling sign-up, sign-in, and session management.
  - Works seamlessly with our database setup via Drizzle.
- **Drizzle ORM**
  - A lightweight, TypeScript-friendly ORM for PostgreSQL.
  - Infers types from your database schema, reducing runtime errors.
- **PostgreSQL**
  - A reliable, open-source relational database for storing user accounts, sessions, and application data.
- **Environment Variables**
  - All sensitive values (database URLs, API secrets) live in `.env` files, keeping them out of source control.

Together, these components let us securely manage data and user sessions without juggling multiple repositories or languages.

## 3. Infrastructure and Deployment

We’ve chosen tools that make development consistent across machines and deployment a breeze:

- **Docker & Docker Compose**
  - Provide isolated containers for the application and PostgreSQL database.
  - Guarantee the same environment on every developer’s machine.
- **Vercel**
  - Optimized hosting for Next.js applications.
  - Supports serverless functions (our API routes) and instant global CDN deployment.
- **Git & GitHub**
  - Version control and collaboration platform.
  - Branch-based workflows for feature development and code reviews.
- **Prettier & ESLint**
  - Automated code formatting and linting ensure consistency and catch common mistakes before they reach production.

This setup ensures reliable builds, easy rollbacks, and fast deployments with minimal configuration.

## 4. Third-Party Integrations

Our template leverages a few carefully chosen services to speed up development:

- **Better Auth** (Authentication)
  - Simplifies user management with battle-tested sign-up, sign-in, and session handling.
- **shadcn/ui & Radix UI** (Components)
  - Provides accessible, themeable UI building blocks so you don’t start from scratch.
- **next-themes** (Theming)
  - Manages theme state (light/dark) and persists user preferences.

These integrations save weeks of development time, letting you focus on your unique features instead of reinventing the wheel.

## 5. Security and Performance Considerations

We’ve baked in best practices to keep your app safe and fast:

- **Authentication & Session Security**
  - Sessions are stored securely in PostgreSQL via Better Auth.
  - API routes enforce protected access for sensitive pages (like the dashboard).
- **Environment Isolation**
  - Docker containers limit the blast radius of any local issues.
  - Secrets are never hard-coded.
- **Type Safety**
  - TypeScript and Drizzle ORM work together to catch type mismatches between your code and database.
- **Optimized Rendering**
  - SSR and SSG ensure users get fast initial loads and up-to-date content.
- **Utility-First CSS**
  - Tailwind’s purging removes unused styles, keeping CSS bundles small.

These measures help maintain a smooth user experience and protect user data.

## 6. Conclusion and Overall Tech Stack Summary

By assembling these technologies, `bundahara_ai_fullstack` delivers:

- A **robust frontend** powered by Next.js, React, and Tailwind CSS for rapid UI development.
- A **secure backend** with Next.js API routes, Better Auth, Drizzle ORM, and PostgreSQL for data and session management.
- **Infrastructure** that’s easy to run locally (Docker) and scales globally (Vercel).
- **Pre-built integrations** for authentication, theming, and UI components that accelerate development.
- **Built-in safeguards** around type safety, environment management, and performance optimizations.

This tech stack aligns with modern web development goals: fast setup, strong type safety, consistent design, scalable deployment, and a great user experience—all without unnecessary complexity.