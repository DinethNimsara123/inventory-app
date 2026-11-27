# StockFlow — Inventory Management System

A full-stack **Inventory Management System** built with **Next.js 15 (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **JWT authentication (`jose` + `bcryptjs`)** backed by server-side JSON storage.

---

## Features

- **Public Landing Page (`/`)**: Product overview and call-to-action that adapts based on login state (`Login` vs `Go to Dashboard`).
- **JWT Authentication (`/login`)**: Email + password login verified against `bcryptjs` hashes, issuing an HTTP-only, `SameSite=Lax` signed JWT cookie via `jose`.
- **Edge Middleware Protection (`middleware.ts`)**: Protects `/dashboard/:path*` and `/inventory/:path*` from unauthenticated visitors and redirects signed-in users away from `/login`.
- **Analytics Dashboard (`/dashboard`)**: Displays user name and role badge, total items, total stock quantity, total inventory value, low-stock alerts (`quantity < 10`), and the 5 most recently added items.
- **Inventory Catalog (`/inventory`)**:
  - Search by item name/description and filter by category via URL `searchParams`.
  - Responsive desktop table and mobile card grid.
  - Server-validated **Add New Item** form using React `useActionState` and Next.js Server Actions.
  - Admin-only **Delete** button with inline confirmation step.
- **Item Detail View (`/inventory/[id]`)**: Displays all item metadata (`id`, `name`, `category`, `quantity`, `price`, `description`, `createdAt`, `createdBy`) with a custom `not-found.tsx` page for missing IDs.
- **Strict Server-Side RBAC**: `deleteItem` enforces `requireAdmin()` on the server by reading and verifying the JWT role claim directly from the cookie—non-admin requests are rejected with `"Only admins can delete items"`.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, Server Components, Server Actions, Edge Middleware)
- **Language**: TypeScript & React 19
- **Styling**: Tailwind CSS v4 + `next/font/google` (`Inter`)
- **Authentication**: `jose` (HS256 JWT in HTTP-only cookie) + `bcryptjs` (password hashing)
- **Persistence**: Node.js `fs/promises` JSON storage (`data/inventory.json`, `data/users.json`) with serialized write queue and atomic temp-file rename

---

## Project Structure

```text
inventory-app/
├── app/
│   ├── layout.tsx              # Shared layout, Inter font, Navbar
│   ├── page.tsx                # Public landing page
│   ├── not-found.tsx           # Global 404 page
│   ├── error.tsx               # Global error boundary
│   ├── login/
│   │   ├── page.tsx            # Login page
│   │   └── actions.ts          # loginAction & logoutAction Server Actions
│   ├── dashboard/
│   │   ├── page.tsx            # Protected analytics dashboard
│   │   └── loading.tsx         # Dashboard loading skeleton
│   └── inventory/
│       ├── page.tsx            # Protected catalog + Add form + search/filter
│       ├── loading.tsx         # Inventory loading skeleton
│       ├── actions.ts          # addItem & deleteItem Server Actions
│       └── [id]/
│           ├── page.tsx        # Dynamic item detail page
│           └── not-found.tsx   # Item not found page
├── components/                 # Navbar, AddItemForm, InventoryList, DeleteButton, StatCard, RoleBadge, FormMessage, LoginForm
├── lib/
│   ├── auth.ts                 # createSession, clearSession, verifyToken, getSession, requireUser, requireAdmin, role checks
│   ├── inventory.ts            # fs/promises CRUD, write queue, atomic writes, Vercel /tmp fallback
│   ├── users.ts                # User lookup & bcrypt password verification
│   └── validation.ts           # Server-side input validators
├── data/
│   ├── inventory.json          # 10 seeded inventory items
│   └── users.json              # Seeded admin & normal user with bcrypt hashes
├── scripts/
│   └── seed-users.mjs          # Generates bcrypt hashes for seeded users
├── middleware.ts               # Edge route protection using jose
├── .env.example                # Environment variable template
├── .env.local                  # Local environment secrets (git-ignored)
├── .gitignore
└── README.md
```

---

## Setup & Local Development

1. **Install dependencies**

   ```bash
   cd inventory-app
   npm install
   ```

2. **Create `.env.local` from `.env.example`**

   ```bash
   cp .env.example .env.local
   ```

   Update `JWT_SECRET` in `.env.local` to a long random secret string (32+ characters).

3. **(Optional) Re-generate seeded user hashes**

   ```bash
   node scripts/seed-users.mjs
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Production build check**

   ```bash
   npm run build
   npm run start
   ```

---

## Required Environment Variables

Define these in `.env.local` locally and in the hosting provider's environment settings for production (names only—never commit secrets):

- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `DATA_DIR`
- `NEXT_PUBLIC_APP_URL`

---

## How Roles & Permissions Work

Roles are stored per user in `data/users.json` (`"admin"` or `"user"`). During login:

1. `verifyUserCredentials` verifies the email and compares the password against the stored `bcryptjs` hash.
2. `createSession` embeds `role` (alongside `sub`, `name`, `email`) into a signed HS256 JWT stored in an HTTP-only cookie.
3. On every protected Server Action (`addItem`, `deleteItem`), the server calls `requireUser()` or `requireAdmin()` which verifies the JWT signature and checks the `role` claim:
   - **Visitor** (unauthenticated): `/` and `/login` only.
   - **User** (`role: "user"`): `/dashboard`, `/inventory`, `/inventory/[id]`, and `addItem`. Delete buttons are hidden, and direct calls to `deleteItem` are rejected with `"Only admins can delete items"`.
   - **Admin** (`role: "admin"`): Full user permissions plus `deleteItem`.

### Seeded Test Accounts

- **Admin**: `admin@inventory.com` / `Admin@123`
- **User**: `user@inventory.com` / `User@123`

---

## Deploying to Vercel

1. Push the `inventory-app` repository to GitHub/GitLab/Bitbucket.
2. Import the project into [Vercel](https://vercel.com) (set Root Directory to `inventory-app` if deploying from a parent folder).
3. In **Project Settings → Environment Variables**, configure:
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
   - `DATA_DIR`
   - `NEXT_PUBLIC_APP_URL`
4. Deploy.

### File-Writing Limitation on Vercel (`/tmp` Approach)

Vercel's serverless filesystem mounts the application bundle (`./data`) as **read-only**. To prevent runtime `EROFS` errors while keeping the JSON file requirement intact, `lib/inventory.ts` and `lib/users.ts` detect `process.env.VERCEL`:

- On first access in a serverless instance, the seed JSON files are copied from `./data` into `/tmp/data`.
- Subsequent reads and atomic writes operate against `/tmp/data`.
- **Limitation**: `/tmp` on Vercel is ephemeral and per-instance—changes persist only for the lifetime of a warm serverless container and are not shared across instances or deployments. For multi-user production persistence on Vercel, migrate `lib/inventory.ts` to a managed database or object store (e.g., PostgreSQL or Vercel Blob).

---

## AI Assistance Acknowledgement

AI tools were used during development to assist with scaffolding, component structure, TypeScript types, and documentation. The author has reviewed, tested, and understands the authentication flow (`jose` + `bcryptjs`), Edge middleware, Server Actions, role-based access control, and JSON file persistence logic implemented in this project.
