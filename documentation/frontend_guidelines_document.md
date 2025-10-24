# Frontend Guideline Document for bundahara_ai_fullstack

This document outlines the frontend architecture, design principles, and technologies used in the `bundahara_ai_fullstack` project. It’s written in clear, everyday language so anyone can understand how the frontend is set up and why certain choices were made.

## 1. Frontend Architecture

### Frameworks and Libraries
- **Next.js 15 (App Router)**: Provides file-based routing, server components, and optimized rendering (SSR, SSG, ISR).  
- **React 18**: Core library for building user interfaces in a component-based way.  
- **TypeScript**: Enables type safety across all code, catching errors early and improving tooling.  
- **Tailwind CSS v4**: Utility-first CSS framework for rapid styling without writing custom classes.  
- **shadcn/ui (Radix UI based)**: A set of accessible, ready-to-use UI components (buttons, inputs, modals, etc.).  
- **next-themes**: Manages light/dark mode and custom themes at runtime.

### How It Supports Scalability, Maintainability, and Performance
- **Scalability**: The App Router’s file-based structure keeps pages, layouts, and API routes in logical folders. As the app grows, new routes and components can be added without confusion.  
- **Maintainability**: Component-driven design (with `components/`) and clear separation of concerns (`lib/`, `db/`, `styles/`) make it easy to find and update code. TypeScript ensures consistent types end to end.  
- **Performance**: Next.js features like SSR (Server-Side Rendering), SSG (Static Site Generation), and ISR (Incremental Static Regeneration) deliver content quickly. Tailwind’s unused CSS purging keeps stylesheets small.

## 2. Design Principles

### Key Principles
1. **Usability**: Interfaces must feel intuitive. Forms guide users with clear labels and validations.  
2. **Accessibility**: Built on Radix UI fundamentals. All interactive elements support keyboard and screen readers.  
3. **Responsiveness**: Mobile-first layout using Tailwind’s responsive utilities (`sm:`, `md:`, `lg:`).  
4. **Consistency**: Reuse shadcn/ui components to maintain a unified look and behavior.  
5. **Performance**: Minimize bundle size, lazy-load non-critical components, and optimize images.

### Applying These Principles
- **Form Validation**: Real-time feedback using accessible ARIA attributes.  
- **Navigation**: Clear header and sidebar layouts that adapt to screen size.  
- **Theming Toggle**: A `ThemeToggle` component lets users switch modes, and preferences persist across sessions.

## 3. Styling and Theming

### Styling Approach
- **Utility-First CSS**: Tailwind CSS for most styling needs.  
- **Global Styles**: `styles/globals.css` defines base typography, resets, and custom utility classes for common patterns.  
- **Class Merging**: A `cn` helper merges conditional Tailwind classes in components.

### Theming
- **Dark/Light Mode**: Managed by `next-themes`. A `ThemeProvider` wraps the app in `app/layout.tsx`.  
- **Custom Themes**: Easily extendable via Tailwind’s theme configuration (`tailwind.config.ts`).

### Visual Style
- **Design Style**: Modern flat design—clean surfaces, clear typography, and subtle shadows.  
- **Font**: Inter, a versatile sans-serif that scales well across devices.

### Color Palette
- `--color-primary`: #2563EB (blue-600)  
- `--color-primary-hover`: #1D4ED8 (blue-700)  
- `--color-secondary`: #F59E0B (amber-500)  
- `--color-success`: #10B981 (emerald-500)  
- `--color-error`: #EF4444 (red-500)  
- `--color-background-light`: #FFFFFF  
- `--color-background-dark`: #1F2937  
- `--color-surface-light`: #F3F4F6  
- `--color-surface-dark`: #111827

## 4. Component Structure

### Organization and Reuse
- **components/ui/**: Base components from `shadcn/ui` (Button, Input, Form, etc.).  
- **components/**: Custom components (AuthButtons, SiteHeader, AppSidebar, ThemeToggle).  
- **Naming**: File names match component names (e.g., `Button.tsx`). Props are strongly typed in TypeScript.

### Benefits of Component-Based Architecture
- **Reusability**: Share UI pieces across pages without duplication.  
- **Isolation**: Each component manages its own markup, styles, and logic.  
- **Testability**: Small components are easier to write unit tests for.

## 5. State Management

### Approach and Libraries
- **React Context & useState**: Used for light global state (e.g., theme).  
- **Local State**: Individual components manage their own state via `useState` and `useReducer`.  
- **Authentication State**: `better-auth` provides hooks for session data (via `lib/auth-client.ts`).

### Sharing State Across Components
- **Context Providers**: Placed in `app/layout.tsx` to wrap sections that need access (theme, auth session).  
- **Custom Hooks**: E.g., `useMobile` for responsive behavior and `useSession` for auth status.

## 6. Routing and Navigation

### Routing Library
- **Next.js App Router**: File-based routing in the `app/` folder. Folders and files under `app/` map directly to URL paths.  
- **API Routes**: Serverless endpoints under `app/api/`, handling authentication and any backend logic.

### Navigation Structure
- **Public Routes**: `/`, `/sign-in`, `/sign-up`.  
- **Protected Routes**: `/dashboard` and its subpages. Access is checked via `better-auth` on the server before rendering.  
- **Layout Wrappers**: Global layout (`app/layout.tsx`), dashboard layout (`app/dashboard/layout.tsx`) include headers, sidebars, and footers.

## 7. Performance Optimization

### Strategies
1. **Lazy Loading**: Dynamic `import()` for non-critical components (e.g., charts, heavy widgets).  
2. **Code Splitting**: Automatically handled by Next.js; each route loads only the code it needs.  
3. **Image Optimization**: Use Next’s `<Image>` component for responsive, lazy-loaded images.  
4. **Asset Minification**: Tailwind CSS purges unused classes, and Next.js minifies JS/CSS in production.  
5. **Server Components**: Offload data fetching to the server to reduce client bundle size.

### User Experience Benefits
- Faster initial page loads.  
- Reduced data usage on mobile.  
- Smoother interactions with less JavaScript to parse.

## 8. Testing and Quality Assurance

### Testing Strategies
- **Unit Tests**: Focus on individual components and utility functions (Jest or Vitest + React Testing Library).  
- **Integration Tests**: Test API routes and database interactions (supertest with Drizzle ORM mocks).  
- **End-to-End Tests**: Simulate user flows (sign-up, sign-in, dashboard) with Cypress or Playwright.

### Tools and Frameworks
- **Jest / Vitest**: Fast, modern test runners.  
- **React Testing Library**: Encourages testing from the user’s perspective.  
- **Cypress / Playwright**: Browser-based end-to-end testing for critical paths.  
- **ESLint & Prettier**: Enforce code style and catch potential errors before they reach CI.

## 9. Conclusion and Overall Frontend Summary

This frontend setup for `bundahara_ai_fullstack` blends modern frameworks (Next.js 15, React 18) with a utility-first styling approach (Tailwind CSS) and a robust UI component library (shadcn/ui). Key principles—usability, accessibility, and performance—are baked into the design. TypeScript and clear folder structures make maintenance straightforward, while built-in theming and responsive utilities ensure the app looks great on any device.

Unique aspects:
- **Next.js App Router** with server and client components.  
- **Better Auth** integration for a seamless authentication flow.  
- **Drizzle ORM** for end-to-end type-safe database interaction.  
- **shadcn/ui & Radix** for accessible, polished UI blocks.

By following these guidelines, developers can maintain a consistent, high-quality frontend that scales with project needs and delivers a smooth user experience.