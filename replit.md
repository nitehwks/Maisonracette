# Overview

Maison Racette is a faith-driven creative marketplace built as a full-stack web application. The platform connects creators who share faith-centered values, allowing them to sell handcrafted goods, digital downloads, and inspired creations. The application features a curated seller approval process, product catalog management, shopping cart functionality, blog content for community engagement, and newsletter subscriptions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with pages for home, marketplace, product details, seller profiles, community blog, and static pages
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with endpoints for products, sellers, categories, cart operations, blog posts, and applications
- **Session Management**: Express sessions for cart persistence across requests
- **Middleware**: Custom logging middleware for API request tracking

## Data Layer
- **Database**: PostgreSQL configured through Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations with schema definitions in shared directory
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Data Validation**: Zod schemas shared between client and server for type safety

## Component Organization
- **Shared Schema**: Common TypeScript types and Zod validation schemas in `/shared` directory
- **Modular Components**: Reusable UI components for products, sellers, blog posts, and cart functionality
- **Layout Components**: Header with navigation and shopping cart, footer with newsletter signup
- **Page Components**: Individual pages for different sections of the application

## Development Setup
- **Build System**: Vite for frontend development with hot module replacement
- **Production Build**: esbuild for server bundling, Vite for client assets
- **Type Checking**: Shared TypeScript configuration across client, server, and shared code
- **Path Aliases**: Configured for clean imports (@/ for client, @shared for shared code)

# External Dependencies

## Database and ORM
- **Neon Database**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Lucide React**: Icon library for consistent iconography
- **React Icons**: Additional icons including social media icons

## Forms and Validation
- **React Hook Form**: Form state management and validation
- **Hookform Resolvers**: Integration between React Hook Form and Zod
- **Zod**: Runtime type validation and schema definition

## Development Tools
- **Replit Integration**: Development environment optimizations and error handling
- **tsx**: TypeScript execution for development server
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

## Frontend Libraries
- **TanStack Query**: Server state management, caching, and synchronization
- **Wouter**: Lightweight client-side routing
- **class-variance-authority**: Type-safe CSS class variance management
- **clsx**: Conditional CSS class composition
- **date-fns**: Date manipulation and formatting