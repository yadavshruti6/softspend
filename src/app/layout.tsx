import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "SoftSpend by Meterline — LLM API cost optimizer",
  description:
    "Free LLM API cost optimizer: enter your workload and see current vs optimised spend across OpenAI, Anthropic, Google, Mistral, DeepSeek and open-weight models — downgrade, routing, caching, batch and Meterline capacity pricing, with no double-counting.",
  openGraph: {
    title: "SoftSpend by Meterline — LLM API cost optimizer",
    description: "How much is your LLM bill overpaying? Instant, free, no email required to see results.",
    type: "website",
    siteName: "SoftSpend by Meterline",
  },
  twitter: {
    card: "summary_large_image",
    title: "SoftSpend by Meterline — LLM API cost optimizer",
    description: "Find the LLM API savings hiding in model choice, routing, caching and batch pricing.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-extrabold tracking-tight">
              Soft<span className="text-emerald-600">Spend</span>
              <span className="ml-2 text-sm font-semibold text-slate-500">by Meterline</span>
            </Link>
            <Link href="/#workload" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Optimise my LLM bill
            </Link>
          </div>
        </header>
        {children}
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          SoftSpend by Meterline · Model prices checked against official provider pages on 19 Dec 2026 ·
          Estimates only — verify before switching models.
        </footer>
      </body>
    </html>
  );
}
