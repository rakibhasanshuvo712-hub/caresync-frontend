import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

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
        </AppProviders>
      </body>
    </html>
  );
}
