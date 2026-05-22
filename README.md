# ☕ JR's Cafe — React.js + Supabase

A fully modernized cafe management and ordering system built with **React.js + Vite**, **Tailwind CSS**, and **Supabase** (PostgreSQL, Auth, Storage, Realtime). Deployable on **Vercel** in minutes.

---

## 📁 Project Structure

```
src/
├── context/
│   ├── AuthContext.jsx        # Auth state, roles (admin/staff/customer)
│   └── CartContext.jsx        # Shopping cart state (persisted to localStorage)
├── layouts/
│   ├── CustomerLayout.jsx     # Public navbar + footer
│   └── AdminLayout.jsx        # Sidebar navigation for admin/staff
├── pages/
│   ├── customer/
│   │   ├── HomePage.jsx       # Landing, featured menu, reviews
│   │   ├── MenuPage.jsx       # Full menu with category filter + search
│   │   ├── OrderPage.jsx      # Cart + checkout form
│   │   ├── OrderSuccessPage.jsx
│   │   ├── TrackPage.jsx      # Order tracking by order ID
│   │   ├── ReservePage.jsx    # Table reservation form
│   │   ├── ReviewPage.jsx     # Review submission with star rating
│   │   └── LoginPage.jsx      # Customer login / signup
│   └── admin/
│       ├── AdminLoginPage.jsx # Admin/staff login (dark theme)
│       ├── DashboardPage.jsx  # Stats, charts, recent orders
│       ├── AdminOrdersPage.jsx
│       ├── AdminOrderDetail.jsx
│       ├── AdminProductsPage.jsx
│       ├── AdminReservations.jsx
│       ├── AdminReviews.jsx
│       ├── AdminStaff.jsx
│       ├── StaffDashboard.jsx
│       └── StaffSalesReport.jsx
├── services/
│   ├── supabase.js            # Supabase client initialization
│   ├── products.js            # Products CRUD + image upload
│   ├── orders.js              # Orders CRUD + tracking + realtime
│   ├── reservations.js        # Reservations CRUD
│   └── api.js                 # Reviews, Staff, Settings services
├── components/
│   └── shared/
│       ├── ProtectedRoute.jsx
│       ├── AdminRoute.jsx
│       └── StaffRoute.jsx
├── App.jsx                    # Route definitions
├── main.jsx                   # React entry point
└── index.css                  # Tailwind + global design tokens
```

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js **v18+**
- npm or yarn
- A [Supabase](https://supabase.com) account (free tier works)
- A [Vercel](https://vercel.com) account (optional, for deployment)

---

### 2. Clone & Install

```bash
# Clone or extract the project
cd jrs-cafe-react

# Install dependencies
npm install
```

---

### 3. Set Up Supabase

#### a) Create a Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a name (e.g. `jrs-cafe`), set a strong DB password, choose a region close to the Philippines (e.g. Singapore)
3. Wait ~2 minutes for provisioning

#### b) Run the SQL Schema

1. In your Supabase project → **SQL Editor** → **New Query**
2. Paste the entire contents of `supabase-schema.sql`
3. Click **Run** — all tables, policies, indexes, and seed data will be created

#### c) Create Storage Bucket (for product images)

1. Go to **Storage** → **New Bucket**
2. Name: `product-images`
3. Toggle **Public bucket** ON
4. Click **Create**

Then go to **Storage → Policies** and add:

- Anyone can **SELECT** (read) from `product-images`
- Admin can **INSERT/UPDATE/DELETE** in `product-images`

#### d) Create Admin Account

1. Go to **Authentication → Users → Invite user**
2. Enter admin email and send invite
3. After they sign up, go to **SQL Editor** and run:

```sql
-- Replace with actual UUID from auth.users
UPDATE public.profiles
SET role = 'admin', full_name = 'Admin Name'
WHERE email = 'admin@yourdomain.com';
```

#### e) Get API Keys

1. Go to **Project Settings → API**
2. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / public key** → `VITE_SUPABASE_ANON_KEY`

---

### 4. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> ⚠️ **Never commit `.env` to Git.** It's already in `.gitignore`.

---

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

| URL                | Description       |
| ------------------ | ----------------- |
| `/`                | Customer homepage |
| `/menu`            | Full menu         |
| `/order`           | Cart & checkout   |
| `/track`           | Order tracking    |
| `/reserve`         | Table reservation |
| `/review`          | Submit review     |
| `/admin/login`     | Admin/staff login |
| `/admin/dashboard` | Admin dashboard   |
| `/staff/dashboard` | Staff dashboard   |

---

## 🧑‍💼 User Roles

| Role       | Access                                                       |
| ---------- | ------------------------------------------------------------ |
| `customer` | Menu, ordering, tracking, reservations, reviews              |
| `staff`    | Staff dashboard, order management, sales reports             |
| `admin`    | Full access — all above + products, staff, reviews, settings |

### Creating Staff Accounts

**Option A — via Admin Panel** (recommended):

1. Log in as admin → **Staff** → **Add Staff**
2. Fill in details including email & password
3. A Supabase Auth account + staff record are created automatically

**Option B — via SQL**:

1. Manually create a user in Supabase Auth
2. Run:

```sql
UPDATE public.profiles SET role = 'staff' WHERE email = 'staff@email.com';
INSERT INTO public.staff (id, name, email) SELECT id, 'Staff Name', email FROM public.profiles WHERE email = 'staff@email.com';
```

---

## 🚢 Deploy to Vercel

### a) Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — JR's Cafe React"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jrs-cafe.git
git push -u origin main
```

### b) Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Framework: **Vite** (auto-detected)
4. **Add Environment Variables**:
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your anon key
5. Click **Deploy**

Vercel will auto-deploy on every `git push`. `vercel.json` already handles SPA routing.

### c) Set Up Custom Domain (optional)

1. Vercel → your project → **Settings → Domains**
2. Add your domain and follow DNS instructions

---

## ⚡ Supabase Realtime

Real-time order updates are already configured. When an order status changes in the admin panel, the data refreshes automatically for staff. To ensure this works:

1. Supabase → **Database → Replication**
2. Enable replication for the `orders` and `settings` tables (already added in SQL schema)

---

## 📦 Key Dependencies

| Package                 | Purpose                           |
| ----------------------- | --------------------------------- |
| `react` + `react-dom`   | UI framework                      |
| `vite`                  | Build tool & dev server           |
| `react-router-dom`      | Client-side routing               |
| `@supabase/supabase-js` | Database, auth, storage, realtime |
| `tailwindcss`           | Utility-first CSS                 |
| `react-hot-toast`       | Toast notifications               |
| `react-icons`           | Icon library (Feather Icons)      |
| `recharts`              | Charts on admin dashboard         |

---

## 🎨 Design System

The UI uses a warm coffee-house palette defined in CSS variables:

| Token          | Color     | Use                  |
| -------------- | --------- | -------------------- |
| `--ink`        | `#0d0905` | Darkest backgrounds  |
| `--gold`       | `#c9a84c` | Primary accent, CTAs |
| `--bronze`     | `#a0692a` | Secondary accent     |
| `--parchment`  | `#f7f0e3` | Page background      |
| `--warm-white` | `#fffef9` | Card backgrounds     |
| `--text-body`  | `#2e1e0f` | Main text            |
| `--text-muted` | `#7a6248` | Secondary text       |

Typography:

- **Headings**: `Cormorant Garamond` (elegant serif)
- **Body**: `Jost` (clean geometric sans-serif)

---

## 🔧 Customization

### Change Cafe Name / Location

Edit `index.html` (title), `CustomerLayout.jsx` (nav logo), and `HomePage.jsx` (hero text).

### Change Delivery Fee

In `src/pages/customer/OrderPage.jsx`, update:

```js
const DELIVERY_FEE = 50; // ← change this
```

### Add Product Categories

In `src/pages/customer/MenuPage.jsx` and `src/pages/admin/AdminProductsPage.jsx`, update:

```js
const CATEGORIES = ["Coffee", "Iced Coffee", "Pastry", "Snacks", "Others"];
```

### Change Operating Hours

In `src/pages/customer/ReservePage.jsx`:

```js
<input ... min="06:00" max="21:00" .../>
```

---

## 🛡️ Security Notes

- All tables use **Row Level Security** (RLS) policies
- Admin-only routes are protected by `AdminRoute` component
- Supabase anon key is safe to expose in frontend (it's read-only by design)
- Never expose your `service_role` key in the frontend
- Passwords are handled entirely by Supabase Auth (bcrypt)

---

## 🐛 Troubleshooting

| Problem                     | Solution                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| `Missing Supabase env vars` | Ensure `.env` has correct keys and restart `npm run dev`                                 |
| Auth not working            | Check Supabase Auth → URL Configuration — add `http://localhost:5173` to allowed origins |
| Images not loading          | Ensure `product-images` storage bucket exists and is public                              |
| RLS blocking queries        | Check that the user's `profiles.role` matches the policy condition                       |
| Orders realtime not working | Enable realtime in Supabase → Database → Replication                                     |

---

## 📞 Support

Built for JR's Cafe, Calape, Bohol. For issues, open a GitHub issue or contact the developer.
