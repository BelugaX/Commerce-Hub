# MarketPlus E-Commerce Platform

## Overview

MarketPlus is a full-stack e-commerce marketplace application built with React, Express, and PostgreSQL. The platform supports multi-role users (customers, sellers, admins), product listings with categories, shopping cart functionality, order management, and product reviews. The architecture follows a monorepo structure with shared types and API contracts between frontend and backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React Context for auth and cart
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for UI transitions
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Style**: RESTful endpoints defined in shared route contracts
- **Authentication**: JWT-based with scrypt password hashing
- **Role-Based Access**: Middleware authorization supporting customer, seller, and admin roles

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization
- **Session Storage**: connect-pg-simple for PostgreSQL session management

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Drizzle table definitions, Zod validation schemas, and TypeScript types
- `routes.ts`: API contract definitions with input/output schemas for type-safe API calls

### Key Design Decisions

1. **Type-Safe API Contracts**: The `shared/routes.ts` file defines all API endpoints with Zod schemas for both request and response validation, enabling end-to-end type safety.

2. **JWT Authentication over Sessions**: Uses JWT tokens stored in localStorage rather than server-side sessions, simplifying stateless API authentication.

3. **Cart Persistence**: Shopping cart is stored in localStorage on the client side, not the database, keeping the cart experience fast and reducing server load.

4. **Monorepo Structure**: Single repository with `client/`, `server/`, and `shared/` directories allows code sharing while maintaining clear separation of concerns.

5. **Component Library**: shadcn/ui provides accessible, customizable components built on Radix UI primitives, offering a consistent design system.

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **jsonwebtoken**: JWT token generation and verification
- **Session Secret**: `SESSION_SECRET` environment variable for JWT signing

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI primitives (dialogs, dropdowns, tooltips, etc.)
- **framer-motion**: Animation library for smooth transitions
- **lucide-react**: Icon library

### Development Tools
- **Vite**: Development server with HMR and production bundling
- **esbuild**: Server-side bundling for production builds
- **drizzle-kit**: Database migration and schema management CLI