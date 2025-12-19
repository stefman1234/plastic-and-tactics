# Quick Start Guide - Database Setup

## Your Supabase Credentials

- **Project URL:** https://ffqequpkomfpzsreyzgk.supabase.co
- **Project ID:** ffqequpkomfpzsreyzgk
- **Region:** Asia
- **Status:** ✅ Configured in .env.local

## Step 1: Set Up Database Schema

### Option A: Using Supabase Dashboard (Recommended)

1. **Go to Supabase SQL Editor:**
   - Visit: https://supabase.com/dashboard/project/ffqequpkomfpzsreyzgk/sql
   - Or navigate to your project > SQL Editor

2. **Create New Query:**
   - Click "New query" button

3. **Copy and Paste Schema:**
   - Open the file: `lib/db/schema.sql`
   - Copy ALL the contents (Ctrl+A, Ctrl+C)
   - Paste into the SQL Editor

4. **Run the Schema:**
   - Click "Run" or press Ctrl+Enter
   - Wait for completion (should take 5-10 seconds)

5. **Verify Tables Created:**
   - Go to Table Editor (left sidebar)
   - You should see these tables:
     - users
     - products
     - categories
     - product_categories
     - orders
     - order_items
     - gaming_tables
     - bookings
     - news
     - carts
     - discount_codes
     - loyalty_points
     - points_transactions

### Option B: Using psql Command Line

```bash
# If you have psql installed
psql "postgresql://postgres:1234@db.ffqequpkomfpzsreyzgk.supabase.co:5432/postgres" < lib/db/schema.sql
```

## Step 2: Create Your First Admin User

After setting up the schema, create your admin account:

### Method 1: Through Supabase Dashboard

1. **Go to Authentication:**
   - Visit: https://supabase.com/dashboard/project/ffqequpkomfpzsreyzgk/auth/users

2. **Add User:**
   - Click "Add user" > "Create new user"
   - Enter your email and password
   - Click "Create user"

3. **Make User Admin:**
   - Go to Table Editor > users table
   - Find your user (by email)
   - Edit the row
   - Change `role` from `'user'` to `'admin'`
   - Save

### Method 2: Using SQL

```sql
-- Run this in SQL Editor after creating user via Auth
UPDATE users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

## Step 3: Generate NextAuth Secret

1. **Generate a secret:**
   ```bash
   # In Git Bash or WSL
   openssl rand -base64 32
   ```

2. **Update .env.local:**
   Replace the `NEXTAUTH_SECRET` value with the generated secret

## Step 4: Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Step 5: Test Login (After Auth UI is Built)

Once we build the login pages, you can:
1. Go to `/login`
2. Enter your email and password
3. Access admin features at `/admin`

## Current Status

✅ Environment variables configured
✅ Project structure ready
✅ Supabase credentials added
⏳ Database schema needs to be run (Step 1)
⏳ Admin user needs to be created (Step 2)
⏳ NextAuth secret needs to be generated (Step 3)

## Next Development Steps

After database setup, we'll build:
1. Login/Registration pages
2. Admin dashboard
3. Product management
4. Public product catalog
5. Shopping cart
6. Checkout flow

## Troubleshooting

### Can't access Supabase Dashboard
- Make sure you're logged in to supabase.com
- Use this direct link: https://supabase.com/dashboard/project/ffqequpkomfpzsreyzgk

### SQL Schema Errors
- Make sure to copy the ENTIRE schema.sql file
- Run it all at once, not in parts
- Check for any existing tables and drop them if needed

### User Not Appearing in users Table
- The `users` table is populated by a trigger when a user signs up
- For the first admin, you may need to manually insert a record
- Or create the user through Auth first, then update the role

## Need Help?

Check these files:
- `SETUP.md` - Detailed setup instructions
- `PROJECT-STATUS.md` - Current project status
- `lib/db/schema.sql` - Database schema to run
