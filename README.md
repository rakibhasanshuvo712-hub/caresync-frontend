# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

CareSync is a full-stack, role-based healthcare booking and telehealth management ecosystem. It connects patients with verified medical specialists, private clinics, and diagnostic centers while offering AI-guided health triage, collision-free slot booking, secure SSLCommerz payment verification, and downloadable PDF consultation invoices.

## Live Deployment
- **Frontend URL:** [https://caresync-frontend-rho.vercel.app](https://caresync-frontend-rho.vercel.app)
- **Backend API URL:** [https://caresync-backend-peach.vercel.app](https://caresync-backend-peach.vercel.app)

## Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `superadmin@caresync.health` | `CareSync#9284!` |
| **Doctor / Operator** | `farhana.rahman@caresync.com` | `Doctor@1234` |
| **Patient (`user`)** | `patient@caresync.com` | `Patient@1234` |

*(You can also sign in with Google OAuth or register a new Patient / Doctor account on `/register`.)*

## Key Features
- **Clinical Telehealth Home:** Emergency & 24/7 assurance bar, animated hero with quick specialty/city search, live doctor consultation preview card, 12 verified doctors fetched dynamically from MongoDB, interactive departments, 4-step patient care journey, trust metrics & animated testimonial slider, and floating **Ask CareSync AI** button.
- **Compound Specialist Directory (`/doctors`):** Search, department filter, location filter, min/max consultation fee range (BDT `৳`), sorting, and server-side pagination (`.skip()` / `.limit()`).
- **Specialist Detail & Slot Booking (`/doctors/[id]`):** Real-time slot selection with collision protection, symptom/history intake, and live **SSLCommerz Sandbox** checkout flow.
- **AI Health Assistant (`/ai-assistant`):** Interactive triage chat recommending medical departments, urgency levels, and verified platform specialists with safety disclaimers.
- **Three Role-Based Dashboards:**
  - **Patient (`/dashboard/patient`):** Upcoming/completed appointments, cancel pending bookings (via modal confirmation), payment history, downloadable PDF receipts, and saved specialists wishlist.
  - **Doctor / Operator (`/dashboard/operator`):** Submit **Doctor Request Form** (`PUT /api/doctors/me`), await Admin approval to unlock the **Time Schedule & Slots** form, view all booked patients (**My Patients** queue), progress status (`Pending -> In-Progress -> Completed`), issue digital prescriptions, and inspect MongoDB aggregation analytics.
  - **Admin (`/dashboard/admin`):** Review pending doctor applications & license certificates, **Approve / Deny / Suspend** doctors, **Ban / Unban** any patient or user account, manage user roles, view global analytics, and audit SSLCommerz transactions.
- **Profile & ImgBB Integration (`/profile`):** Update contact details, bio, clinic info, and upload avatars via ImgBB API.
- **About (`/about`) & Contact (`/contact`):** Clinical standards, partner centers, emergency hotlines, interactive map, and support ticket submission.
- **Dark / Light Theme Toggle:** Persistent theme preference via `next-themes`.
- **Zero Browser Alerts:** All confirmations and notifications use `sonner` toasts and custom accessible modals.

## Tech Stack
- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (Clinical Medical Teal & Sky palette)
- **Icons & Motion:** `lucide-react`, `framer-motion`
- **Notifications & Validation:** `sonner`, `zod`
- **Charts & PDF:** `recharts`, `jspdf`

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env.local` and fill in your values:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id
   NEXT_PUBLIC_PAYMENT_GATEWAY=sslcommerz
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Security Practices
- Secrets and API keys are stored strictly in environment variables (never hardcoded or committed).
- `poweredByHeader: false` and strict HTTP security headers configured in `next.config.ts` (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `Permissions-Policy`).
- Strict password validation (min 6 chars, uppercase + lowercase).
- Protected dashboard routes enforced via `RouteGuard` and backend JWT role-based middleware (`401`/`403`).
- Optimized doctor portrait assets (~97% compressed) with immutable long-term caching.
