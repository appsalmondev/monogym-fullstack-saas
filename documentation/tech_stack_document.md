# Tech Stack Document

## 1. Frontend Technologies

**Purpose:** Deliver a fast, responsive, and accessible user interface for gym owners, staff, trainers, and members.

- **Next.js (App Router)**
  - Server-side rendering for fast initial loads and SEO.
  - Built-in routing and API Routes simplify page and backend logic in one framework.
- **React**
  - Declarative UI library used by Next.js for building interactive components.
- **TypeScript**
  - Adds type safety across components, reducing bugs and clarifying data structures (e.g., member profiles, class schedules).
- **Tailwind CSS**
  - Utility-first styling for rapid, consistent design without writing custom CSS from scratch.
- **shadcn/ui**
  - Ready-made, accessible React components (buttons, forms, tables, cards) that follow Tailwind’s design system.
  - Speeds up building pages like class schedules, membership lists, and financial reports.
- **next-themes**
  - Manages light/dark mode toggling and theme persistence.

**How It Enhances UX:**
- Consistent look and feel across all pages.
- Responsive design works seamlessly on desktop and mobile devices.
- Dark mode support out of the box.
- Fast page loads via server-side rendering and clever caching.

---

## 2. Backend Technologies

**Purpose:** Handle authentication, data storage, business logic, and API endpoints that power the application.

- **Next.js API Routes**
  - Organizes backend logic in `/app/api` alongside frontend code.
  - Endpoints for actions like class booking (`/api/classes/book`), payment creation, and check-in processing.
- **Better Auth**
  - Authentication library providing secure sign-up/sign-in flows.
  - Serves as the foundation for Role-Based Access Control (RBAC) across five user roles (Super Admin, Owner, Staff, Trainer, Member).
- **Drizzle ORM**
  - Type-safe, code-first ORM for defining database schemas in TypeScript.
  - Simplifies queries and migrations for entities like members, classes, subscriptions, and payments.
- **PostgreSQL**
  - Relational database well-suited for structured data and complex queries (reports, aggregations).

**How They Work Together:**
1.  A client request hits a Next.js API Route.
2.  Better Auth middleware verifies the user’s token and role.
3.  Business logic runs (e.g., checking class capacity).  
4.  Drizzle ORM interacts with PostgreSQL to read or write records.
5.  API responds with data or an error message, and the UI updates accordingly.

---

## 3. Infrastructure and Deployment

**Purpose:** Ensure reliable, scalable, and easy-to-maintain environments from development through production.

- **Docker**
  - Containerizes the application for consistent environments across machines.
  - Simplifies local development, testing, and on-premise deployments.
- **Vercel**
  - Deployment platform optimized for Next.js, offering automatic builds, global CDN, and seamless scaling.
  - Supports serverless functions (for API Routes) and edge caching for static assets.
- **Version Control: Git & GitHub**
  - Manages source code history and enables collaboration through pull requests.
- **CI/CD with GitHub Actions** (recommended)
  - Automates testing, builds, and deployments on every push or pull request.
  - Ensures code quality with linting, type checks, and test suites before merging.

**Benefits:**
- Predictable deployments and rollbacks.
- High availability (targeting 99.9% uptime).
- Rapid iteration via automated pipelines.

---

## 4. Third-Party Integrations

**Purpose:** Extend functionality without reinventing common services.

- **Payment Gateways (Midtrans, Xendit)**
  - Create payment intents, handle webhooks for transaction updates, process refunds.
  - Ensures secure PCI-compliant payment flows.
- **(Optional) Analytics & Monitoring**
  - Tools like Google Analytics or Sentry can be added for usage tracking and error reporting.

**How They Enhance the Project:**
- Offload complex payment processing and compliance requirements.
- Gain insights into user behavior and application health.

---

## 5. Security and Performance Considerations

**Security Measures:**
- **Better Auth & RBAC**
  - Strict role checks on API Routes and page middleware to protect sensitive data and actions.
- **Server-Side Validation**
  - Validate all incoming data in API handlers (e.g., class IDs, payment tokens) to prevent injection attacks.
- **Database Encryption & Backups**
  - Use PostgreSQL’s built-in encryption features and regular backups for data protection.
- **Secure Headers & HTTPS**
  - Enforce SSL/TLS and set HTTP security headers via Next.js configuration or edge middleware.

**Performance Optimizations:**
- **Next.js Caching Strategies**
  - Use `getServerSideProps`, `getStaticProps`, and incremental static regeneration to balance freshness and speed.
- **Image Optimization**
  - Next.js Image component automatically resizes and serves images in modern formats.
- **Database Indexing & Query Optimization**
  - Add indexes on frequently queried columns (e.g., `user_id`, `class_date`).
- **Load Testing**
  - Use tools like k6 or Apache JMeter to simulate up to 10,000 concurrent users and identify bottlenecks.
- **Code Splitting & Lazy Loading**
  - Dynamically import heavy components to reduce initial bundle size.

---

## 6. Conclusion and Overall Tech Stack Summary

This tech stack combines modern JavaScript/TypeScript frameworks, a robust database layer, and containerized deployment to meet MonoGym’s goals:

- **Scalability:** Next.js on Vercel with Docker supports auto-scaling to 10,000 concurrent users.
- **Speed:** Server-side rendering and optimized assets deliver sub-2 second response times.
- **Security:** Better Auth, RBAC, and best practices ensure data protection and compliance.
- **Developer Experience:** TypeScript, Drizzle ORM, Tailwind CSS, and shadcn/ui accelerate feature development and reduce bugs.
- **Extensibility:** Modular code structure and clear directory conventions allow seamless addition of new features (e.g., QR/RFID check-in, advanced reporting).

By leveraging these carefully chosen technologies, the MonoGym application is well-positioned for rapid growth, high reliability, and an outstanding user experience that stands out in the fitness SaaS market.