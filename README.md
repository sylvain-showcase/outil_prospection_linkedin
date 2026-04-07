# LinkSpection — Multi-Tenant Workflow Dashboard

A production-ready Next.js (App Router) dashboard connected to Supabase for multi-tenant workflow monitoring.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4** + **shadcn/ui**
- **Supabase** (Auth + Postgres)
- **@supabase/ssr** for safe server/client usage

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.local` and fill in your Supabase project values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  (optional, never used in browser)
```

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Your Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Service role key for server-only admin operations (not used yet) |

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (fonts, metadata)
│   ├── page.tsx                # Redirects to /app
│   ├── login/
│   │   └── page.tsx            # Email/password login form
│   └── (dashboard)/
│       └── app/
│           ├── page.tsx        # Tenant selector
│           └── [tenantSlug]/
│               ├── layout.tsx  # Sidebar + top bar layout
│               ├── overview/   # KPIs + recent runs
│               ├── workflows/  # Workflow list + detail
│               └── settings/
│                   └── users/  # Team members (read-only)
├── components/
│   ├── ui/                     # shadcn/ui components
│   └── dashboard/              # App-specific components
├── lib/
│   ├── supabase/
│   │   ├── server.ts           # Server-side Supabase client
│   │   ├── client.ts           # Browser-side Supabase client
│   │   └── middleware.ts       # Session refresh + route protection
│   ├── data/
│   │   ├── tenants.ts          # Tenant data access
│   │   ├── workflows.ts        # Workflow data access
│   │   ├── runs.ts             # Workflow runs + KPIs
│   │   └── users.ts            # Tenant users data access
│   ├── format.ts               # Date/duration formatters
│   └── utils.ts                # Tailwind merge utility
├── types/
│   └── database.ts             # TypeScript types for all tables
└── middleware.ts                # Next.js middleware (route protection)
```

## Multi-Tenant Architecture

### How tenant resolution works

1. **Slug-based routing**: Every tenant page is under `/app/[tenantSlug]/...`
2. **Slug → ID resolution**: The `[tenantSlug]` layout resolves the slug to a `tenants.id` via `getTenantBySlug()`
3. **Scoped queries**: Every data access function requires a `tenantId` parameter — all Supabase queries filter with `.eq("tenant_id", tenantId)`
4. **No implicit filtering**: Tenant scoping is enforced at the data layer, not through hidden client-side filters

### Tenant switcher

- Top bar has a dropdown to switch between tenants the user belongs to
- If a user has exactly one tenant, they're redirected straight to that tenant's overview

## Auth Flow

1. **Middleware** (`src/middleware.ts`) runs on every request:
   - Refreshes the Supabase session
   - Redirects unauthenticated users on `/app/*` to `/login`
   - Redirects authenticated users on `/login` to `/app`
2. **Login page** uses Supabase `signInWithPassword` (email + password)
3. **Sign-out** button available in the top bar and tenant selector

## Enabling RLS Later

When ready to enable Row Level Security, you'll need to:

1. **Enable RLS on each table** in Supabase Dashboard or via SQL:
   ```sql
   ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
   ALTER TABLE tenant_users ENABLE ROW LEVEL SECURITY;
   ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
   ALTER TABLE workflow_runs ENABLE ROW LEVEL SECURITY;
   ALTER TABLE events ENABLE ROW LEVEL SECURITY;
   ```

2. **Create policies** scoped to `auth.uid()`. Example for `workflows`:
   ```sql
   CREATE POLICY "Users can view their tenant's workflows"
   ON workflows FOR SELECT
   USING (
     tenant_id IN (
       SELECT tenant_id FROM tenant_users
       WHERE user_id = auth.uid()
     )
   );
   ```

3. **No code changes needed**: Because all queries already filter by `tenant_id` and use the user's Supabase session token, RLS policies will layer on top seamlessly.

4. **Optional**: Remove the explicit `.eq("tenant_id", ...)` filters if you prefer RLS-only enforcement (not recommended — defense in depth is better).

## Routes

| Path | Description |
|---|---|
| `/login` | Email/password login |
| `/app` | Tenant selector (or auto-redirect if single tenant) |
| `/app/[tenantSlug]/overview` | KPI cards + recent runs table |
| `/app/[tenantSlug]/workflows` | Workflow list with status badges |
| `/app/[tenantSlug]/workflows/[workflowId]` | Workflow detail with runs + JSON drawer |
| `/app/[tenantSlug]/settings/users` | Team members (read-only) |
