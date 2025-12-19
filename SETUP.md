# Plastic and Tactics - Setup Guide

## Prerequisites

- Node.js 20+ installed
- npm or yarn package manager
- Supabase account
- SendGrid account (for emails)
- Stripe account (test mode)

## Step 1: Clone and Install Dependencies

```bash
cd plastic-and-tactics
npm install
```

## Step 2: Set Up Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a new account
2. Create a new project
3. Once the project is ready, go to **Project Settings** > **API**
4. Copy the following values:
   - Project URL
   - `anon` public key
   - `service_role` secret key

## Step 3: Create Database Tables

1. In your Supabase project, go to **SQL Editor**
2. Copy the entire contents of `lib/db/schema.sql`
3. Paste it into the SQL Editor and click **Run**
4. This will create all tables, indexes, and Row Level Security policies

## Step 4: Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in the Supabase values from Step 2:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

3. Generate a NextAuth secret:
   ```bash
   openssl rand -base64 32
   ```
   Add it to `.env.local`:
   ```env
   NEXTAUTH_SECRET=your-generated-secret
   ```

4. Set up SendGrid:
   - Create account at [https://sendgrid.com](https://sendgrid.com)
   - Generate an API key
   - Add to `.env.local`:
   ```env
   SENDGRID_API_KEY=SG.your-api-key
   SENDGRID_FROM_EMAIL=noreply@yourdomain.com
   ```

5. Set up Stripe (Test Mode):
   - Create account at [https://stripe.com](https://stripe.com)
   - Get test API keys from Dashboard
   - Add to `.env.local`:
   ```env
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   ```

## Step 5: Run the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Step 6: Create Your First Admin User

Since we don't have a registration flow yet, you need to create your first user directly in Supabase:

### Method 1: Using Supabase Dashboard

1. Go to **Authentication** > **Users** in Supabase
2. Click **Add user**
3. Enter email and password
4. After creating the user, go to **Table Editor** > **users**
5. Find the user and set `role` to `'admin'`

### Method 2: Using SQL

```sql
-- This will be done automatically when you sign up through the app
-- But for the first admin, you may need to manually update:

UPDATE users
SET role = 'admin'
WHERE email = 'youremail@example.com';
```

## Project Structure

```
plastic-and-tactics/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (shop)/            # Shop pages (products, cart, checkout)
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── products/         # Product components
│   ├── cart/             # Cart components
│   └── layout/           # Layout components
├── lib/                   # Utilities and configs
│   ├── db/               # Database schemas
│   ├── auth.ts           # Auth helpers
│   └── supabase.ts       # Supabase client
├── types/                 # TypeScript type definitions
└── prisma/               # Database migrations (future)
```

## Next Steps

After setup, you can start building:

1. **Authentication Pages** - Login and registration
2. **Product Management** - Admin interface for products
3. **Product Catalog** - Public product browsing
4. **Shopping Cart** - Cart functionality
5. **Checkout** - Order processing with Stripe
6. **Table Booking** - Booking system
7. **Admin Dashboard** - Management interface

## Development Workflow

### Running Tests
```bash
npm run test        # Run tests
npm run test:watch  # Watch mode
```

### Building for Production
```bash
npm run build       # Build for production
npm run start       # Start production server
```

### Code Quality
```bash
npm run lint        # Run ESLint
npm run format      # Format with Prettier
```

## Deployment to Google Cloud Run

See `DEPLOYMENT.md` for detailed instructions on deploying to Google Cloud Run.

## Troubleshooting

### Database Connection Issues
- Verify Supabase URL and keys are correct
- Check if your IP is whitelisted in Supabase (usually not required)
- Ensure database schema was created successfully

### Authentication Issues
- Verify NEXTAUTH_SECRET is set
- Verify NEXTAUTH_URL matches your development URL
- Check Supabase Auth is enabled

### Email Issues
- Verify SendGrid API key is valid
- Check sender email is verified in SendGrid
- Verify SendGrid sandbox mode is disabled

## Support

For issues and questions:
- Check the documentation in `/docs`
- Review the FRD: `Plastic-and-Tactics-FRD.docx`
- Check the build plan: `BUILD-OUT-PLAN.md`

## Security Notes

- Never commit `.env.local` to version control
- Use test Stripe keys in development
- Enable Row Level Security in Supabase
- Regularly update dependencies

##License

Proprietary - Plastic and Tactics © 2025
