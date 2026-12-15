import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "SoftSpend — Audit your AI tool spend in 60 seconds",
  description:
    "Free AI-spend audit for startups: enter what you pay for Cursor, ChatGPT, Claude, Copilot and more, and instantly see where you're overspending.",
  openGraph: {
    title: "SoftSpend — Audit your AI tool spend in 60 seconds",
    description: "Instant, free audit of your team's AI subscriptions. No email required to see your results.",
    type: "website",
    siteName: "SoftSpend",
  },
  twitter: { card: "summary_large_image", title: "SoftSpend — AI spend audit", description: "Find the AI subscriptions your team is overpaying for." },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-extrabold tracking-tight">
              Soft<span className="text-emerald-600">Spend</span>
            </Link>
            <a href="#audit" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Run my free audit
            </a>
          </div>
        </header>
        {children}
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          SoftSpend · Pricing checked against official vendor pages on 15 Dec 2026 · Estimates only — verify before switching plans.
        </footer>
      </body>
    </html>
  );
}
