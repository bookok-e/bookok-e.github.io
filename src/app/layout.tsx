import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Bot, ExternalLink } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "bookok-e Docs Hub",
  description:
    "AI로 생성한 PR 리뷰 보고서·설계 문서를 시각화하고 LLM 맥락으로 재사용하는 엔지니어링 문서 허브",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                <BookOpen className="h-4 w-4" />
              </span>
              <span className="tracking-tight">bookok-e Docs Hub</span>
            </Link>

            <nav className="flex items-center gap-3 text-sm">
              <Link
                href="/llms.txt"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                <Bot className="h-4 w-4" />
                <span>llms.txt</span>
              </Link>
              <a
                href="https://github.com/bookok-e/bookok-e.github.io"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              Markdown 원본: <code className="font-mono text-slate-700">content/**/*.md</code> · LLM 인덱스:{" "}
              <Link href="/llms.txt" className="underline hover:text-slate-800">
                /llms.txt
              </Link>
            </p>
            <p>Built with Next.js Static Export for GitHub Pages</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
