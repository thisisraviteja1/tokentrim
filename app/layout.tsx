import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenTrim — find the LLM bill you're overpaying",
  description: "Free LLM cost optimizer: see what your workload should cost across OpenAI, Anthropic, Gemini, Mistral, DeepSeek and Llama.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-extrabold tracking-tight">Token<span className="text-emerald-700">Trim</span></Link>
            <span className="text-xs text-stone-500">Free · No login · Prices checked 2026-12-15</span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-stone-500">
          Estimates from published list prices — see PRICING_SOURCES.md in the repo. Built for the Meterline take-home; Meterline is a fictional company.
        </footer>
      </body>
    </html>
  );
}
