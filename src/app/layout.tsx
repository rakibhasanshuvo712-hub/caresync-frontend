import type { Metadata } from "next";
import Link from "next/link";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Stethoscope } from "lucide-react";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ScrollProgress } from "@/components/ui/scroll-progress";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CareSync — Next-Gen Telehealth & Specialist Care Booking",
    template: "%s | CareSync Health",
  },
  description:
    "Connect with verified medical specialists, book collision-free in-person or video consultations, receive AI-guided triage, and pay securely.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
        <AppProviders>
          <ScrollProgress />
          <div className="bg-gradient-to-r from-teal-800 via-cyan-800 to-sky-800 px-4 py-1.5 text-center text-[11px] font-medium text-teal-50">
            <span>24/7 Verified Doctor Consultations • Same-Day Video &amp; Clinic Slots</span>
            <span className="mx-2 hidden opacity-50 sm:inline">|</span>
            <span className="hidden font-semibold text-amber-200 sm:inline">
              Medical Emergency? Call 999 / 112 immediately
            </span>
          </div>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Link
            href="/ai-assistant"
            aria-label="Ask AI Health Assistant"
            className="btn-gradient fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-white shadow-xl shadow-teal-900/25"
          >
            <Stethoscope className="h-4 w-4" />
            <span className="hidden sm:inline">Ask CareSync AI</span>
          </Link>
        </AppProviders>
      </body>
    </html>
  );
}
