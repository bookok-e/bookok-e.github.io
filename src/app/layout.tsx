import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "bookok-e Docs Hub",
  description:
    "Apple-design-analysis 디자인 시스템 기반 PR 리뷰 대시보드·설계 문서 허브 및 LLM 맥락 인덱스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen flex flex-col bg-[#ffffff] text-[#1d1d1f]">
        <header className="sticky top-0 z-40 w-full bg-[#000000] text-[#ffffff]">
          <div className="mx-auto flex h-[44px] max-w-[1440px] items-center justify-between px-4 sm:px-8 text-[12px] font-normal leading-none tracking-[-0.12px]">
            <Link
              href="/"
              className="apple-focus-ring inline-flex items-center gap-2 text-[#ffffff] hover:opacity-80 transition-opacity"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>bookok-e</span>
            </Link>

            <nav
              aria-label="Global navigation"
              className="flex items-center gap-5 overflow-x-auto whitespace-nowrap"
            >
              <Link
                href="/"
                className="apple-focus-ring text-[#ffffff]/90 hover:text-[#ffffff] transition-colors"
              >
                Overview
              </Link>
              <Link
                href="/#pr-dashboard"
                className="apple-focus-ring text-[#ffffff]/90 hover:text-[#ffffff] transition-colors"
              >
                PR 대시보드
              </Link>
              <Link
                href="/#docs-explorer"
                className="apple-focus-ring text-[#ffffff]/90 hover:text-[#ffffff] transition-colors"
              >
                문서 탐색
              </Link>
              <Link
                href="/llms.txt"
                className="apple-focus-ring text-[#ffffff]/90 hover:text-[#ffffff] transition-colors"
              >
                llms.txt
              </Link>
              <a
                href="https://github.com/bookok-e/bookok-api/pulls"
                target="_blank"
                rel="noreferrer"
                className="apple-focus-ring text-[#ffffff]/90 hover:text-[#ffffff] transition-colors"
              >
                GitHub
              </a>
            </nav>
          </div>
        </header>

        <div className="sticky top-[44px] z-30 w-full bg-[#f5f5f7]/80 backdrop-blur-[20px] backdrop-saturate-[180%] border-b border-black/[0.08]">
          <div className="mx-auto flex h-[52px] max-w-[1440px] items-center justify-between px-4 sm:px-8">
            <Link
              href="/"
              className="apple-focus-ring font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#1d1d1f]"
            >
              bookok-e Docs Hub
            </Link>

            <div className="flex items-center gap-5">
              <Link
                href="/#pr-dashboard"
                className="apple-focus-ring hidden sm:inline-block text-[14px] font-normal leading-[1.29] tracking-[-0.224px] text-[#333333] hover:text-[#0066cc]"
              >
                실제 PR 평가
              </Link>
              <Link
                href="/docs-index.json"
                className="apple-focus-ring hidden md:inline-block text-[14px] font-normal leading-[1.29] tracking-[-0.224px] text-[#333333] hover:text-[#0066cc]"
              >
                JSON Index
              </Link>
              <Link
                href="/#pr-dashboard"
                className="apple-focus-ring apple-pressable inline-flex items-center justify-center rounded-full bg-[#0066cc] px-[18px] py-[7px] text-[14px] font-normal leading-none tracking-[-0.224px] text-[#ffffff]"
              >
                PR 리뷰 보기
              </Link>
            </div>
          </div>
        </div>

        <main className="w-full flex-1">{children}</main>

        <footer className="w-full bg-[#f5f5f7] text-[#333333] border-t border-[#e0e0e0]">
          <div className="mx-auto max-w-[980px] px-4 py-16 sm:px-6">
            <div className="grid grid-cols-1 gap-8 border-b border-[#e0e0e0] pb-10 sm:grid-cols-3">
              <div>
                <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
                  문서 아카이브
                </h2>
                <ul className="mt-2">
                  <li>
                    <Link
                      href="/#pr-dashboard"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      PR 대시보드
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/docs/pr-reviews/pr-006-data4library-candidates/"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      PR #6 리뷰 보고서
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/docs/pr-reviews/pr-001-project-skeleton/"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      PR #1 리뷰 보고서
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
                  설계 &amp; 시스템
                </h2>
                <ul className="mt-2">
                  <li>
                    <Link
                      href="/docs/designs/docs-hub-architecture/"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      문서 허브 아키텍처
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#docs-explorer"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      전체 문서 검색
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
                  LLM 맥락 &amp; 저장소
                </h2>
                <ul className="mt-2">
                  <li>
                    <Link
                      href="/llms.txt"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      /llms.txt 인덱스
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/docs-index.json"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      /docs-index.json
                    </Link>
                  </li>
                  <li>
                    <a
                      href="https://github.com/bookok-e/bookok-e.github.io"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[17px] font-normal leading-[2.41] tracking-normal text-[#333333] hover:text-[#0066cc]"
                    >
                      bookok-e.github.io
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[12px] font-normal leading-none tracking-[-0.12px] text-[#7a7a7a]">
              <p>
                Single Source of Truth: content/**/*.md · Design System:
                Apple-design-analysis
              </p>
              <p>Next.js Static Export · GitHub Pages</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
