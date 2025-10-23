# Backend Structure Document for MonoGym

## 1. Backend Architecture

This section describes how the server side of MonoGym is organized, the frameworks and patterns we use, and how it all comes together to support a fast, reliable, and maintainable service.

**Overall Design**
- Built on Next.js API Routes for handling backend logic alongside frontend server components.  
- Written entirely in TypeScript for strong typing, reducing bugs and improving developer experience.  
- Organized into clear, feature-based modules under `/app/api`, `/db`, `/lib`, and `/components`.

**Key Frameworks & Patterns**
- Next.js App Router & Server Components:  
  • Server-side rendering for dashboards and critical pages  
  • API routes for business workflows (bookings, payments, check-ins)
- Better Auth library:  
  • Manages authentication flows (sign-up, sign-in, password reset)  
  • Foundation for extending Role-Based Access Control (RBAC)
- Drizzle ORM:  
  • Code-first schema definitions in TypeScript  
  • Migration support and query builders for PostgreSQL
- Docker for containerization and environment consistency.

**How It Supports**
- **Scalability:**  
  • Serverless deployment on Vercel auto-scales API routes  
  • Containerized services enable horizontal scaling in other clouds or on-prem
- **Maintainability:**  
  • Clear separation of concerns by folder: API logic, database models, UI components  
  • Type safety across the stack ensures changes propagate predictably
- **Performance:**  
  • Next.js caching strategies and server components minimize client-server round trips  
  • Drizzle’s query optimizations and indexing in PostgreSQL speed up data access

## 2. Database Management

**Database Technology**
- Type: Relational (SQL)  
- System: PostgreSQL (v13+)
- ORM: Drizzle ORM (TypeScript-first)

**Data Organization**
- Entities: Users, Members, Trainers, Classes, Bookings, MembershipPackages, Payments
- Tables defined via Drizzle’s code-first schema files under `/db/schema/`
- Migrations handled by Drizzle’s built-in migration tool

**Access Patterns & Practices**
- Use parameterized queries via Drizzle to prevent SQL injection
- Define indexes on frequently queried columns (e.g., `userId`, `classId`, `startTime`)
- Batch reads for dashboard statistics (e.g., `COUNT`, `SUM`) to reduce round trips
- Soft deletion (e.g., `deletedAt` timestamp) for auditability and safe rollbacks

## 3. Database Schema

Below is the PostgreSQL schema in human-readable form and the corresponding SQL definitions.

**Human-Readable Entity Descriptions**
- **users**: Stores login credentials and role information.  
- **members**: Links a user record to gym membership details.  
- **trainers**: Contains trainer profiles and employment data.  
- **membership_packages**: Defines available subscription plans (name, price, duration).  
- **classes**: Scheduled gym sessions with a trainer, time slot, and capacity.  
- **bookings**: Records when a member books a class slot.  
- **payments**: Tracks payment attempts, amounts, methods, and statuses.

**PostgreSQL Schema**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('SuperAdmin','Owner','Staff','Trainer','Member')),
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);

CREATE TABLE members (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  membership_package_id INTEGER REFERENCES membership_packages(id),
  status VARCHAR(20) NOT NULL CHECK (status IN ('active','paused','expired')),
  join_date DATE NOT NULL,
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);

CREATE TABLE trainers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  specialization TEXT,
  hire_date DATE,
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);

CREATE TABLE membership_packages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  duration_days INTEGER NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);

CREATE TABLE classes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  trainer_id INTEGER REFERENCES trainers(id),
  start_time TIMESTAMP WITHOUT TIME ZONE NOT NULL,
  end_time TIMESTAMP WITHOUT TIME ZONE NOT NULL,
  capacity INTEGER NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  member_id INTEGER REFERENCES members(id),
  class_id INTEGER REFERENCES classes(id),
  status VARCHAR(20) NOT NULL CHECK (status IN ('booked','cancelled','attended','no_show')),
  booked_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  member_id INTEGER REFERENCES members(id),
  amount NUMERIC(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending','completed','failed','refunded')),
  method VARCHAR(50),
  transaction_id VARCHAR(255),
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT now()
);
```

## 4. API Design and Endpoints

The project leverages RESTful endpoints built with Next.js API Routes. Authentication hooks and RBAC middleware guard protected routes.

**Core Authentication Routes**
- `POST /api/auth/signup`: Create new user account  
- `POST /api/auth/login`: Issue session token or cookie  
- `POST /api/auth/logout`: Invalidate session

**User & Profile**
- `GET /api/users/me`: Fetch logged-in user info and role
- `PUT /api/users/me`: Update profile details

**Memberships & Packages**
- `GET /api/membership-packages`: List available plans
- `POST /api/members`: Enroll a user in a membership plan
- `GET /api/members/:id`: View member details

**Classes & Bookings**
- `GET /api/classes`: List scheduled classes
- `GET /api/classes/:id`: Class details
- `POST /api/classes/book`: Book a class slot (member only)
- `POST /api/classes/cancel`: Cancel a booking

**Check-In System**
- `POST /api/checkin/qr`: Validate QR code and record attendance

**Payments**
- `POST /api/payments/create-intent`: Initiate payment with Midtrans/Xendit
- `POST /api/payments/webhook`: Handle gateway callbacks/webhooks
- `GET /api/payments/:id`: Query payment status

**Dashboard Data**
- `GET /api/dashboard/summary`: Aggregated stats (members, revenue, check-ins)
- `GET /api/dashboard/reports`: Time-series or exportable CSV data

## 5. Hosting Solutions

**Application Hosting**
- Primary: Vercel (Serverless Functions & Edge Network)  
  • Instant global deployment, automatic SSL, built-in CDN  
  • Auto-scaling to handle 10,000+ concurrent users  
  • Zero-config CI/CD from GitHub/GitLab
- Containerization: Docker images for local dev, staging, or alternative cloud providers

**Database Hosting**
- Managed PostgreSQL (e.g., AWS RDS, Supabase, or DigitalOcean Managed DB)  
  • Automated backups, high availability, read replicas

## 6. Infrastructure Components

**Load Balancing & Traffic**
- Vercel Edge Network distributes requests across regions  
- Built-in load balancing for API routes and static assets

**Caching**
- Next.js ISR (Incremental Static Regeneration) for dashboard pages  
- In-memory caching (optional Redis) for session and heavy reads

**Content Delivery Network (CDN)**
- Vercel’s built-in CDN for all frontend assets, images, and scripts

**Container Registry & CI/CD**
- Docker Hub or GitHub Container Registry for images  
- GitHub Actions pipeline for testing, linting, building, and deploying

## 7. Security Measures

**Authentication & Authorization**
- Better Auth library for secure password storage and session management  
- Role-Based Access Control (RBAC) implemented via Next.js middleware

**Data Protection**
- TLS (HTTPS) enforced for all client-server communication  
- Environment variables for secrets management (no hard-coded keys)
- Encryption of sensitive data at rest (database supports encryption)

**Input Validation & Sanitization**
- Zod schemas on API inputs to prevent malformed data  
- Parameterized queries in Drizzle ORM to prevent SQL injection

**Compliance & Auditing**
- Logging of key events (login attempts, payments, booking changes)  
- Audit fields (`created_at`, `updated_at`, `deleted_at`) in tables  
- Prepare for PCI DSS and GDPR compliance by design

## 8. Monitoring and Maintenance

**Monitoring Tools**
- Vercel Analytics for real-time performance metrics  
- Sentry or LogRocket for error tracking and user session replay
- Prometheus & Grafana (optional) for custom metrics

**Logging**
- Structured logs (JSON) via a logging library (e.g., Winston)  
- Centralized log storage (e.g., Datadog, AWS CloudWatch)

**Maintenance Strategies**
- Automated database backups with point-in-time recovery  
- Scheduled migrations and versioning via Drizzle  
- Regular dependency updates and security patching (Dependabot/GitHub alerts)  
- Monthly load and performance testing to validate SLAs (<2s response time)

## 9. Conclusion and Overall Backend Summary

The MonoGym backend combines the power of Next.js serverless functions, Better Auth, and Drizzle ORM over PostgreSQL to deliver a scalable, maintainable, and high-performance foundation. Docker ensures consistency across environments, while Vercel provides auto-scaling, global delivery, and built-in CDN for both the API and frontend. Robust security, comprehensive monitoring, and clear code organization align with business goals of 99.9% uptime, <2 second response times, and support for 10,000+ concurrent users. Unique aspects like code-first schemas, Next.js Server Components, and modular authentication make this setup a strong, developer-friendly accelerator for building the full MonoGym SaaS platform.