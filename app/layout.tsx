import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "TokenTrim — find the LLM bill you're overpaying",
  description: "Free LLM cost optimizer: see what your workload should cost across OpenAI, Anthropic, Gemini, Mistral, DeepSeek and Llama.",
  openGraph: {
    title: "TokenTrim — find the LLM bill you're overpaying",
    description: "Free LLM cost optimizer: see what your workload should cost across OpenAI, Anthropic, Gemini, Mistral, DeepSeek and Llama.",
    type: "website",
    siteName: "TokenTrim",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim — find the LLM bill you're overpaying",
    description: "Free LLM cost optimizer: see what your workload should cost across OpenAI, Anthropic, Gemini, Mistral, DeepSeek and Llama.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#047857",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-stone-900 focus:px-4 focus:py-2 focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-extrabold tracking-tight">Token<span className="text-emerald-700">Trim</span></Link>
            <span className="text-xs text-stone-600">Free · No login · Prices checked 2026-12-15</span>
          </div>
        </header>
        <main id="main-content" className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-stone-600">
          Estimates from published list prices — see PRICING_SOURCES.md in the repo. Built for the Meterline take-home; Meterline is a fictional company.
        </footer>
      </body>
    </html>
  );
}
