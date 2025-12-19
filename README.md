# Plastic and Tactics - Warhammer Gaming Store Platform

A comprehensive e-commerce, community, and hobby management platform for a Games Workshop retail store.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Supabase account
- SendGrid account (for emails)
- Stripe account (test mode)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your actual API keys
   ```

3. **Set up database**
   - Create a Supabase project
   - Run the SQL schema in `lib/db/schema.sql` in your Supabase SQL editor
   - Update `.env.local` with your Supabase credentials

4. **Run development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📚 Documentation

- **[SETUP.md](SETUP.md)** - Complete setup guide
- **[PROJECT-STATUS.md](PROJECT-STATUS.md)** - Current project status
- **[BUILD-OUT-PLAN.md](BUILD-OUT-PLAN.md)** - Full development plan
- **[PROJECT-TIMELINE.md](PROJECT-TIMELINE.md)** - Project timeline

## 🏗️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **Auth:** NextAuth.js
- **UI:** Tailwind CSS + shadcn/ui
- **Email:** SendGrid
- **Payments:** Stripe
- **Deployment:** Google Cloud Run

## 📂 Project Structure

```
plastic-and-tactics/
├── app/               # Next.js app router
│   ├── api/          # API routes
│   └── page.tsx      # Home page
├── components/        # React components
│   └── ui/           # shadcn/ui components
├── lib/              # Utilities
│   ├── db/           # Database utilities
│   ├── auth.ts       # Auth helpers
│   └── supabase.ts   # Supabase client
├── types/            # TypeScript types
└── middleware.ts     # Route protection
```

## 🎯 Phase 1 Features (✅ Complete)

### Core Infrastructure
- [x] Next.js 14 with TypeScript and App Router
- [x] Supabase PostgreSQL database with RLS
- [x] NextAuth.js v5 authentication system
- [x] Tailwind CSS + shadcn/ui components
- [x] Role-based access control (guest, user, premium, staff, admin)

### E-Commerce
- [x] Product catalog with categories and filtering
- [x] Product management (admin interface)
- [x] Shopping cart with persistence
- [x] Checkout flow with shipping options
- [x] Order management system
- [x] Order status tracking
- [x] Admin order dashboard

### Table Booking
- [x] Gaming table booking system
- [x] Visual availability calendar
- [x] Booking management (user and admin)
- [x] Booking status updates

### Content Management
- [x] News/announcements CMS
- [x] Public news listing and detail pages
- [x] Admin content management interface

### Admin Features
- [x] Comprehensive admin dashboard with metrics
- [x] User management
- [x] Product inventory management
- [x] Order processing and fulfillment
- [x] Booking management
- [x] Low stock alerts

### Email Notifications
- [x] SendGrid integration
- [x] Order confirmation emails
- [x] Booking confirmation emails
- [x] Welcome emails
- [x] Order status update emails

### DevOps
- [x] Docker containerization
- [x] Google Cloud Run deployment configuration
- [x] GitHub Actions CI/CD pipeline
- [x] Health check endpoints
- [x] Production-ready security headers

## 🔐 Security

- Row Level Security (RLS) enabled in Supabase
- JWT-based authentication
- Protected API routes
- Secure password hashing
- Environment variable protection

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🤝 Contributing

This is a private project. See development guidelines in the project documentation.

## 📄 License

Proprietary - Plastic and Tactics © 2025

## 📞 Support

For setup help, see [SETUP.md](SETUP.md) or review the build plan documentation.
