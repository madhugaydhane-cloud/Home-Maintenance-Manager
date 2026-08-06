# Home Maintenance Manager

Track appliances, warranties, repairs, invoices, service providers, and maintenance reminders in one place.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase (Auth, Postgres, Storage)
- React Hook Form / Zod ready validation helpers
- date-fns

## MVP features

- Account signup / login
- One home with rooms
- Appliance management
- Automatic warranty expiry + reminders
- Maintenance tasks and completion flow
- Repair history
- Service-provider contacts
- Document uploads (private storage)
- Basic expense tracking
- Dashboard with urgent items

## Setup

### 1. Install

```bash
npm install
```

### 2. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com)
2. Open the SQL editor and run:
   - `supabase/schema.sql`
   - `supabase/storage.sql`
3. In **Authentication → Providers → Email**, disable “Confirm email” for local MVP testing (or keep it on and confirm via inbox)

### 3. Environment variables

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these under **Project Settings → API**.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Suggested first path

1. Sign up
2. Create your home and rooms
3. Add an appliance with purchase date, warranty months, and service interval
4. Upload the invoice under Documents
5. Check Dashboard and Reminders

## Project layout

```text
src/app/(app)/     Authenticated screens
src/app/(auth)/    Login / signup
src/lib/actions/   Server actions (mutations)
src/lib/supabase/  Browser / server / proxy clients
supabase/          SQL schema + storage policies
```

## Notes

- Row Level Security scopes all home data to the signed-in owner
- Uploaded files go to the private `home-docs` bucket
- Family sharing, multiple properties, and AI invoice extraction are intentionally out of MVP scope
