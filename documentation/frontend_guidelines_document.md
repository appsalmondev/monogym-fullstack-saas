# Frontend Guideline Document

This document outlines the frontend setup for the **monogym-fullstack-saas** project. It covers the architecture, design principles, styling, components, state management, routing, performance practices, and testing approaches to ensure clarity, consistency, and ease of onboarding.

## 1. Frontend Architecture

### Frameworks and Libraries
- **Next.js (App Router)**: Provides page-based routing, server-side rendering (SSR), and API routes. It powers both the UI and the backend endpoints in a unified codebase.
- **React**: Used for building declarative, component-based user interfaces.
- **TypeScript**: Adds type safety across components, props, and utility modules.
- **Tailwind CSS**: Utility-first CSS framework for rapid styling and responsive design.
- **shadcn/ui**: Pre-built, customizable React components styled with Tailwind to accelerate UI development.
- **next-themes**: Simple theme (light/dark) switching based on user preference or system settings.

### Scalability, Maintainability, Performance
- **File-based routing**: Scales with feature folders under `/app`, keeping routes and related components together.
- **Server Components**: Fetch data on the server to reduce bundle size and improve initial load times.
- **Client Components isolation**: Only imported where interactivity is required, minimizing JavaScript sent to the browser.
- **Type-safe schemas**: Drizzle ORM data models (frontend types) reduce synchronization bugs between client and server.
- **Containerization-ready**: Docker setup ensures that the development and production environments behave identically.

## 2. Design Principles

### Usability
- Clear, concise navigation and labeling.
- Actionable feedback (e.g., toast messages, inline form validation).

### Accessibility (A11y)
- Semantic HTML elements (buttons, landmarks, forms).
- Keyboard navigable components (focus states, skip links).
- ARIA attributes where needed (e.g., `aria-live` for dynamic content).

### Responsiveness
- Mobile-first approach with Tailwind’s responsive utilities.
- Grid and flex layouts adjust seamlessly across screen sizes.

### Consistency
- Reuse shadcn/ui components for form elements, tables, cards, and buttons to maintain a unified look and behavior.

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS**: Utility classes for spacing, typography, color, and layout.
- **BEM-like conventions**: For small custom CSS modules when Tailwind utilities are insufficient (e.g., complex animations).
- **CSS in JS**: Not used—uses pure Tailwind utility classes and shadcn/ui tokens.

### Theming
- Managed by **next-themes** for light and dark modes.
- Theme classes (`.light`, `.dark`) applied at the root, controlling color variables and Tailwind’s `dark:` variants.

### Visual Style
- **Design Style**: Modern flat design with subtle glassmorphism on cards (light blur, soft shadows).

### Color Palette
- Primary: Indigo 600 (`#4F46E5`)
- Secondary: Indigo 500 (`#6366F1`)
- Success: Green 500 (`#10B981`)
- Warning: Yellow 500 (`#F59E0B`)
- Danger: Red 500 (`#EF4444`)
- Neutral Light: Gray 100–300 (`#F3F4F6` / `#E5E7EB` / `#D1D5DB`)
- Neutral Dark: Gray 700–900 (`#374151` / `#1F2937` / `#111827`)

### Typography
- **Font Family**: Inter (system-alternate sans-serif)
- **Headings**: `font-bold`, varying sizes (`text-2xl` to `text-4xl`)
- **Body Text**: `font-normal text-base` with `leading-relaxed`

## 4. Component Structure

### Organization
- `/app`: Page folders and routes.
- `/components`: Shared, reusable UI components (forms, cards, tables, modals).
- `/components/layouts`: Application shell elements (Header, Sidebar, Footer).
- `/components/[feature]`: Feature-specific building blocks (e.g., ClassCard).

### Reuse and Modularity
- Each component accepts props for data and callbacks, enabling flexible reuse.
- Leverage shadcn/ui primitives (Button, Dialog, Input) to ensure consistent styling and behavior.

### Benefits of Component-based Architecture
- Isolated testing and easier debugging.
- Smaller, focused files that are easier to read and maintain.
- Encourages building a shared component library if the codebase evolves into a monorepo.

## 5. State Management

### Approach
- **Local State**: `useState` and `useReducer` within components for UI interaction (e.g., toggling a modal).
- **Global State**: React Context for theme and authentication status (Better Auth session).
- **Data Fetching & Caching**: Native Next.js data fetching in server components. For client interactions, consider **SWR** or **React Query** to handle caching, revalidation, and loading states.

### Sharing State Across Components
- Authentication context provides user info and roles to any component via a `<SessionProvider>`.
- Theme context (`useTheme`) from next-themes for switching between light and dark.
- For real-time data or complex form flows, centralized store (React Query) can coordinate multiple API calls and cache results.

## 6. Routing and Navigation

### Routing Library
- **Next.js App Router** under `/app`: file-based, nested layouts, and route segments.

### Navigation Structure
- **Layouts**: A root layout wraps all pages with global UI (header, sidebar, footer).
- **Protected Routes**: Custom middleware checks session and role before rendering pages like `/dashboard` or `/members`.
- **Linking**: `<Link>` from `next/link` for client-side transitions.

### Dynamics
- Nested routes for features: `/dashboard/members`, `/dashboard/schedule`, `/dashboard/reports`.
- Member area under `/app/member` for a separate portal layout.

## 7. Performance Optimization

- **Server Components**: Offload data fetching to the server, reducing client bundle size.
- **Code Splitting**: Lazy-load non-essential components with dynamic `import()`.
- **Image Optimization**: Use `next/image` for responsive, auto-optimized images.
- **Caching**: HTTP caching headers on API routes and component-level SWR/React Query caches.
- **Lazy Loading**: Defer loading of charts, reports, or modals until needed.
- **Bundle Analysis**: Periodically run `next build && next analyze` to spot large dependencies.

## 8. Testing and Quality Assurance

### Unit and Component Tests
- **Jest** with **React Testing Library**:
  • Test individual React components and hooks.
  • Assert rendering based on props, events, and accessibility attributes.

### Integration Tests
- Verify how multiple components work together:
  • Form flows (e.g., booking a class: select date, confirm, success message).

### End-to-End (E2E) Tests
- **Playwright** or **Cypress**:
  • Simulate user flows like sign-up, login, class booking, and payment.
  • Run tests against a staging environment to catch regressions.

### Quality Goals
- Aim for ≥85% frontend code coverage.
- Use linting (ESLint) and formatting (Prettier) to enforce style.
- Automated checks in CI pipeline for pull requests.

## 9. Conclusion and Overall Frontend Summary

This guideline provides a clear blueprint for building and scaling the MonoGym frontend. By leveraging Next.js, React, TypeScript, Tailwind CSS, and shadcn/ui, we ensure a maintainable and high-performance codebase. Following the design principles—usability, accessibility, responsiveness—and applying rigorous testing and performance optimizations, the resulting application will be robust, user-friendly, and aligned with MonoGym’s business objectives.