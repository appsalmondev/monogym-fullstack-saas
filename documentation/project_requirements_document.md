# Project Requirements Document for MonoGym Full-Stack SaaS Starter

## 1. Project Overview

MonoGym Full-Stack SaaS Starter is a boilerplate codebase designed to accelerate the development of a gym management platform called **MonoGym**. It provides the foundational pieces needed for a software-as-a-service application that helps gym owners automate daily operations—handling membership management, class scheduling, payments, check-ins, and reporting. By offering a modern tech stack, ready-made UI components, and secure authentication, this starter project lets teams focus on business logic instead of reinventing core infrastructure.

The primary goal of this starter is to deliver a secure and extensible foundation that meets key success criteria:

*   Secure sign-up/sign-in for multiple user roles (Owner, Staff, Trainer, Member)
*   A rich, responsive dashboard that can evolve from static mock data to real-time metrics
*   A code-first data layer with clear schemas for members, classes, payments, and subscriptions
*   A containerized development environment that aligns with high uptime (99.9%) and scalability (10,000 concurrent users) targets

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1)

*   User authentication using Better Auth (sign-up, sign-in, session management)
*   Role-based access control scaffold for five roles (Super Admin, Owner, Staff, Trainer, Member)
*   Interactive dashboard UI with placeholder data
*   Tailwind CSS + shadcn/ui component library setup (forms, tables, cards, buttons)
*   Code-first database schema using Drizzle ORM and PostgreSQL
*   Example Next.js API routes for auth and basic CRUD operations (e.g., `/api/classes`, `/api/members`)
*   Docker configuration for local development
*   Theming support via `next-themes` (light/dark mode)

### Out-of-Scope (Later Phases)

*   Full implementation of payment gateways (Midtrans or Xendit)
*   QR/RFID check-in hardware integration
*   Complete CRUD UI for every entity (only scaffolds provided)
*   End-to-end and performance testing frameworks (Jest, Playwright) setup
*   Migration to a Turborepo monorepo layout
*   Advanced analytics or marketing integrations
*   Native mobile apps or browser extensions

## 3. User Flow

### a) Gym Member Journey

A new user lands on the public sign-up page and creates an account by providing email and password. After verifying their email, they’re redirected to the `/dashboard` home screen, which shows a left-hand menu of available sections (e.g., Classes, Profile). When they click “Classes,” the app fetches available class schedules via the `/api/classes` endpoint and displays them in a table. The member can click a “Book” button next to a class, triggering a POST request to `/api/classes/book`. The UI then displays a confirmation or an error if the class is full.

### b) Gym Owner Journey

A gym owner logs in and arrives at the Owner Dashboard, which currently shows static charts and metrics (member count, revenue, daily check-ins). In Version 1, these widgets read from a placeholder JSON file. The owner can navigate to “Members” to see a table of registered members (static for now) or to “Settings” to adjust profile details. Behind the scenes, each navigation action will use Next.js App Router to render the corresponding React server or client component.

## 4. Core Features

*   **Authentication & RBAC**: Secure sign-up/sign-in, session cookies, and role-based guards in middleware.
*   **Dashboard UI**: Shadcn/ui-based cards, charts, and tables with placeholder data for quick visual feedback.
*   **Responsive Component Library**: Prebuilt and themeable React components (forms, buttons, tables) using Tailwind CSS.
*   **Data Modeling**: Drizzle ORM schema files for `users`, `members`, `classes`, `subscriptions`, `payments`.
*   **API Routes**: Basic Next.js API endpoints for auth and CRUD operations—ready to be extended for booking, payments, and check-ins.
*   **Docker Setup**: `Dockerfile` and `docker-compose.yml` to spin up the app and a PostgreSQL instance locally.
*   **Theming Support**: Light and dark mode switching with `next-themes`.

## 5. Tech Stack & Tools

*   **Frontend**:

    *   Next.js (App Router) with React and TypeScript
    *   Tailwind CSS + shadcn/ui component library
    *   next-themes for dark/light mode

*   **Backend**:

    *   Next.js API Routes (Node.js/TypeScript)
    *   Better Auth for authentication and session management
    *   Drizzle ORM for PostgreSQL database modeling and queries
    *   PostgreSQL as the primary relational database

*   **Deployment & Development**:

    *   Docker & docker-compose for local environment consistency
    *   Vercel (recommended) for cloud deployment and auto-scaling

*   **Potential IDE Extensions**:

    *   VS Code with ESLint, Prettier, and Tailwind CSS IntelliSense

## 6. Non-Functional Requirements

*   **Performance**: API response times under 2 seconds; page loads under 1.5 seconds on 3G.
*   **Scalability**: Handle 10,000 concurrent users via Vercel auto-scaling and caching strategies.
*   **Availability**: 99.9% uptime target with containerized, stateless services.
*   **Security**: OWASP Top 10 compliance; encrypted passwords; server-side input validation; CSRF protection.
*   **Compliance**: Prepare for PCI DSS (payment data) and GDPR (user privacy).
*   **Accessibility**: WCAG 2.1 AA standards; keyboard navigation; sufficient color contrast.

## 7. Constraints & Assumptions

*   The app runs on Node.js v16+ and modern browsers.
*   PostgreSQL version 12+ is available for both local and production.
*   Better Auth supports role-based logic extensions.
*   Future payment gateway credentials (Midtrans/Xendit) will be provided separately.
*   Vercel or a similar platform will handle production hosting.
*   Developers have Docker installed locally.

## 8. Known Issues & Potential Pitfalls

*   **Static vs. Dynamic Data**: Dashboard widgets currently use hardcoded JSON. Plan to replace with real API calls and aggregate queries.
*   **Database Migrations**: Drizzle ORM migrations must be carefully versioned to avoid schema drift.
*   **Payment Integration Complexity**: Webhook handling and idempotency keys can be tricky—consider using a dedicated queue or retry logic.
*   **Container Networking on Windows/macOS**: Docker host networking differences may require explicit port mappings.
*   **Rate Limiting**: API endpoints lack rate-limiting in Version 1—add middleware or a service like Cloudflare in later phases.

To mitigate these issues, adopt incremental development: replace placeholder data early, integrate a migration tool (e.g., Prisma Migrate style), and build unit tests around webhooks and database operations. This PRD provides a clear blueprint, leaving no ambiguity for the AI model to generate detailed technical docs next.
