# Data Portal - Full-Stack Learning Project

A beginner-friendly full-stack web application built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and **Supabase**. Learn how Supabase works with PostgreSQL, Authentication, Database Operations, and Role-Based Access Control.

## What You'll Learn

- **Supabase Auth** - Email/password signup, email verification, password reset
- **PostgreSQL** - Table design, indexes, triggers, and data operations
- **Row Level Security (RLS)** - Database-level access control policies
- **Next.js 15 App Router** - Server Components, Server Actions, Middleware
- **Excel Upload** - Parse .xlsx/.csv files and insert into PostgreSQL
- **Role-Based Access** - Admin vs User permissions with middleware protection

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages and layouts
│   ├── page.tsx            # Home page (public)
│   ├── login/              # Login page
│   ├── signup/             # Signup page
│   ├── verify-email/       # Email verification confirmation
│   ├── forgot-password/    # Password reset request
│   ├── reset-password/     # Set new password
│   ├── dashboard/          # User dashboard (protected)
│   ├── profile/            # User profile (protected)
│   ├── admin/              # Admin pages (admin only)
│   │   ├── page.tsx        # Admin dashboard with stats
│   │   ├── upload/         # Excel file upload
│   │   ├── data/           # Manage/delete records
│   │   └── users/          # Manage users
│   └── auth/callback/      # Supabase auth callback handler
├── components/             # Reusable React components
│   ├── ui/                 # Generic UI (Button, Input, Alert, Pagination)
│   ├── auth/               # Auth forms (Login, Signup, Reset)
│   ├── layout/             # Navbar, Sidebar
│   ├── data/               # DataTable, SearchBar, RecordsView
│   ├── admin/              # Admin-specific (UploadForm, StatsCard, UsersTable)
│   └── profile/            # Profile form
├── lib/                    # Utility libraries
│   ├── supabase/           # Supabase client configs (browser, server, middleware)
│   ├── auth.ts             # Server-side auth helpers (requireAuth, requireAdmin)
│   ├── validations.ts      # Zod form validation schemas
│   └── excel.ts            # Excel/CSV parsing with xlsx package
├── actions/                # Server Actions (run on server, called from client)
│   ├── auth.ts             # Login, signup, logout, password reset
│   ├── data.ts             # CRUD for uploaded_records
│   └── admin.ts            # Admin stats and user management
├── hooks/                  # Client-side React hooks
│   └── useAuth.ts          # Real-time auth state hook
├── types/                  # TypeScript type definitions
│   └── index.ts            # Profile, UploadedRecord, etc.
└── middleware.ts           # Route protection and session refresh

supabase/
└── schema.sql              # Complete database schema with RLS policies

public/
└── sample-data.csv         # Sample file for testing uploads
```

### Folder Purposes

| Folder | Purpose |
|--------|---------|
| `app/` | Pages and layouts using Next.js App Router file-based routing |
| `components/` | Reusable UI components split by domain |
| `lib/` | Shared utilities, Supabase clients, validation schemas |
| `actions/` | Server Actions - secure server-side functions called from forms |
| `hooks/` | Client-side React hooks for browser-only logic |
| `types/` | TypeScript interfaces matching database tables |
| `middleware.ts` | Runs on every request to protect routes and refresh sessions |

---

## Step-by-Step Supabase Setup

### Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up/login
2. Click **"New Project"**
3. Choose an organization, name your project (e.g., "data-portal")
4. Set a strong database password (save it!)
5. Select a region close to you
6. Click **"Create new project"** and wait ~2 minutes

### Step 2: Create Database Tables

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **"New query"**
3. Copy the entire contents of `supabase/schema.sql`
4. Paste and click **"Run"**
5. Verify tables were created in **Table Editor** → you should see `profiles`, `uploaded_records`, `upload_history`

### Step 3: Configure Authentication

1. Go to **Authentication** → **Providers**
2. Ensure **Email** provider is enabled (on by default)
3. Go to **Authentication** → **URL Configuration**
4. Set **Site URL** to `http://localhost:3000`
5. Add **Redirect URLs**:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/verify-email`
   - `http://localhost:3000/reset-password`

### Step 4: Configure Email Verification

1. Go to **Authentication** → **Providers** → **Email**
2. Enable **"Confirm email"** (recommended for learning)
3. For development, you can also disable it temporarily to skip verification
4. Email templates can be customized under **Authentication** → **Email Templates**

### Step 5: Row Level Security (Already in Schema)

The `schema.sql` file already enables RLS and creates policies:

- **profiles**: Users see own profile; admins see all
- **uploaded_records**: All active users can read; only admins can write/delete
- **upload_history**: Admin-only access

### Step 6: Get API Keys

1. Go to **Settings** → **API**
2. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
3. Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 7: Create Your Admin Account

1. Sign up through the app at `/signup`
2. Verify your email (check Supabase **Authentication** → **Users** for the confirmation link in dev)
3. In Supabase **SQL Editor**, run:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

---

## Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

| Variable | Where to Find |
|----------|---------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API → anon public key |
| `NEXT_PUBLIC_SITE_URL` | Your app URL (localhost:3000 in dev) |

---

## Run Instructions

### Prerequisites

- Node.js 18+ installed
- A Supabase project configured (see above)

### Install and Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Test the Application

1. **Sign up** as a regular user at `/signup`
2. **Verify email** (check inbox or Supabase Auth dashboard)
3. **Login** and view the dashboard at `/dashboard`
4. **Promote yourself to admin** (SQL command above)
5. **Login as admin** → redirected to `/admin`
6. **Upload sample data** at `/admin/upload` using `public/sample-data.csv`
7. **View records** on both admin and user dashboards

### Build for Production

```bash
npm run build
npm start
```

---

## How It All Works Together

### Authentication Flow

```
User signs up → Supabase Auth creates user in auth.users
                → Trigger auto-creates profile in profiles table
                → Verification email sent
User clicks link → /auth/callback exchanges code for session
                → Cookies set for session persistence
User logs in    → middleware.ts refreshes session on each request
                → Server Components read session from cookies
```

### Excel Upload Flow

```
Admin selects file → Browser reads file as ArrayBuffer
                   → xlsx package parses to JSON rows
                   → Preview shown in table
Admin confirms     → Server Action validates admin role
                   → Rows inserted into uploaded_records via Supabase
                   → Upload logged in upload_history table
                   → RLS policies verify admin permission at DB level
```

### Security Layers

1. **Middleware** (`middleware.ts`) - Blocks unauthenticated users from protected routes
2. **Server Actions** (`requireAuth`, `requireAdmin`) - Verify role before data operations
3. **Row Level Security** (PostgreSQL) - Database enforces access even if app code has bugs
4. **Zod Validation** - All form inputs validated before reaching Supabase

---

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL, e.g., `https://data-portal.vercel.app`)
4. Deploy!

### Update Supabase for Production

1. In Supabase **Authentication** → **URL Configuration**:
   - Set **Site URL** to your Vercel URL
   - Add production redirect URLs:
     - `https://your-app.vercel.app/auth/callback`
     - `https://your-app.vercel.app/verify-email`
     - `https://your-app.vercel.app/reset-password`

---

## Database Schema Reference

### profiles

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Links to auth.users(id) |
| full_name | TEXT | User's display name |
| email | TEXT | User's email |
| role | TEXT | 'admin' or 'user' |
| is_active | BOOLEAN | Account enabled/disabled |
| created_at | TIMESTAMPTZ | Registration date |

### uploaded_records

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| title | TEXT | Record title |
| category | TEXT | Category grouping |
| description | TEXT | Detailed description |
| value | NUMERIC | Monetary/numeric value |
| status | TEXT | active/inactive/pending |
| created_at | TIMESTAMPTZ | Import date |

### upload_history

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| file_name | TEXT | Original file name |
| uploaded_by | UUID | Admin who uploaded |
| total_rows | INTEGER | Number of rows imported |
| uploaded_at | TIMESTAMPTZ | Upload timestamp |

---

## Excel File Format

Your Excel/CSV file must have these column headers:

| title | category | description | value | status |
|-------|----------|-------------|-------|--------|
| Q1 Report | Finance | Sales summary | 125000.50 | active |

A sample file is included at `public/sample-data.csv`.

---

## License

MIT - Built for educational purposes.
