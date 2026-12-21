# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

CareSync is a full-stack, role-based healthcare booking and telehealth management ecosystem. It connects patients with verified medical specialists, private clinics, and diagnostic centers while offering AI-guided health triage, collision-free slot booking, secure payment verification, and downloadable PDF consultation invoices.

## Live Deployment
- **Frontend URL:** [https://caresync-health.vercel.app](https://caresync-health.vercel.app)

## Test Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@caresync.com` | `Admin@1234` |
| **Specialist / Operator** | *(seed in backend DB)* | *(seed in backend DB)* |
| **Patient** | *(register via `/register` or seed)* | *(user-defined)* |

## Key Features
- **Public Marketplace:** Animated hero search, dynamically fetched featured verified specialists, interactive department browser, 4-step workflow, trust metrics & testimonial slider.
- **Compound Specialist Directory (`/doctors`):** Search, department filter, location filter, min/max consultation fee range, sorting, and server-side pagination.
- **Specialist Detail & Slot Booking (`/doctors/[id]`):** Real-time slot selection with collision protection, symptom/history intake, and SSLCommerz / Stripe checkout flow.
- **AI Health Assistant (`/ai-assistant`):** Interactive triage chat recommending medical departments, urgency levels, and verified platform specialists with safety disclaimers.
- **Role-Based Dashboards:**
  - **Patient (`/dashboard/patient`):** Upcoming/completed appointments, cancel pending bookings (via modal confirmation), payment history, PDF receipts, and saved specialists wishlist.
  - **Specialist / Operator (`/dashboard/operator`):** Create/delete non-overlapping consultation slots, patient queue with status progression (`Pending -> In-Progress -> Completed`), digital prescriptions, and MongoDB aggregation charts.
  - **Admin (`/dashboard/admin`):** Doctor credential verification & suspension, user role management, global analytics dashboard, and transaction audit logs.
- **Profile & ImgBB Integration (`/profile`):** Update contact details, bio, clinic info, and upload avatars directly to ImgBB.
- **Dark / Light Theme Toggle:** Persistent theme preference via `next-themes`.
- **Zero Browser Alerts:** All confirmations and notifications use `sonner` toasts and accessible custom modals.

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4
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
- Environment secrets and API keys are never hardcoded or committed (`.env.local` is gitignored).
- Security HTTP headers configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Strict password validation (min 6 chars, uppercase + lowercase).
- Safe URL checks for user-supplied avatars/documents.
- Protected dashboard routes enforced via `RouteGuard` and backend JWT role-based middleware.
