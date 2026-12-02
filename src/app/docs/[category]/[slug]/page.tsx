import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  FileCode2,
  GitBranch,
  GitPullRequest,
  User,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  extractToc,
  getAllDocs,
  getDocBySlug,
} from "@/lib/docs";
import MarkdownViewer from "@/components/MarkdownViewer";
import PrReviewPanel from "@/components/PrReviewPanel";

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  const docs = getAllDocs();
  return docs.map((doc) => ({
    category: doc.category,
    slug: doc.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const doc = getDocBySlug(category, slug);
  if (!doc) {
    return { title: "문서를 찾을 수 없습니다 | bookok-e Docs Hub" };
  }
  return {
    title: `${doc.title} | bookok-e Docs Hub`,
    description: doc.summary,
  };
}

export default async function DocDetailPage({ params }: PageProps) {
  const { category, slug } = await params;
  const doc = getDocBySlug(category, slug);

  if (!doc) {
    notFound();
  }

  const toc = extractToc(doc.content);
  const catMeta = CATEGORY_LABELS[doc.category];

  return (
    <div>
      {/* Tile 1: Parchment Document Header + Optional AI Review Panel */}
      <section className="w-full bg-[#f5f5f7] text-[#1d1d1f] py-12 sm:py-16 border-b border-[#e0e0e0]">
        <div className="mx-auto max-w-[980px] px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
              <Link
                href="/"
                className="apple-focus-ring inline-flex items-center gap-1 text-[#0066cc] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>허브로 돌아가기</span>
              </Link>
              <span>/</span>
              <span>{catMeta.label}</span>
              <span>/</span>
              <span className="truncate font-mono text-[12px] text-[#333333]">
                {doc.slug}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e0e0e0] bg-[#ffffff] px-3 py-1 font-mono text-[12px] text-[#333333]">
              <FileCode2 className="h-3.5 w-3.5 text-[#7a7a7a]" />
              {doc.repoPath}
            </span>
          </div>

          <div className="rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-0.5 text-[12px] font-normal leading-none ${catMeta.badgeClass}`}
              >
                {catMeta.label}
              </span>
              <span className="rounded-full border border-[#e0e0e0] bg-[#f5f5f7] px-3 py-0.5 text-[12px] font-normal leading-none text-[#333333]">
                {doc.status}
              </span>
              {doc.risk ? (
                <span className="rounded-full border border-[#e0e0e0] bg-[#ffffff] px-3 py-0.5 text-[12px] font-semibold leading-none text-[#1d1d1f]">
                  Risk: {doc.risk}
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 font-display text-[34px] sm:text-[40px] font-semibold leading-[1.1] tracking-normal text-[#1d1d1f]">
              {doc.title}
            </h1>

            {doc.summary ? (
              <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#333333]">
                {doc.summary}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-4 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {doc.date}
              </span>
              {doc.author ? (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {doc.author}
                </span>
              ) : null}
              {doc.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {doc.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#e0e0e0] bg-[#f5f5f7] px-2.5 py-0.5 text-[12px] text-[#333333]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {doc.pr ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[11px] border border-[#e0e0e0] bg-[#f5f5f7] px-4 py-3 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#1d1d1f]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1d1d1f]">
                    <GitPullRequest className="h-4 w-4 text-[#0066cc]" />
                    {doc.pr.repo ? `${doc.pr.repo}#${doc.pr.number}` : `PR #${doc.pr.number}`}
                  </span>
                  {doc.pr.author ? (
                    <span className="text-[#333333]">
                      작성자 {doc.pr.author}
                    </span>
                  ) : null}
                  {doc.pr.branch ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[12px] text-[#333333]">
                      <GitBranch className="h-3.5 w-3.5" />
                      {doc.pr.branch} → {doc.pr.base || "main"}
                    </span>
                  ) : null}
                  {(doc.pr.filesChanged !== undefined ||
                    doc.pr.additions !== undefined ||
                    doc.pr.deletions !== undefined) ? (
                    <span className="font-mono text-[12px] text-[#333333]">
                      {doc.pr.filesChanged !== undefined
                        ? `${doc.pr.filesChanged} files · `
                        : ""}
                      {doc.pr.additions !== undefined
                        ? `+${doc.pr.additions} `
                        : ""}
                      {doc.pr.deletions !== undefined
                        ? `-${doc.pr.deletions}`
                        : ""}
                    </span>
                  ) : null}
                </div>
                {doc.pr.url ? (
                  <a
                    href={doc.pr.url}
                    target="_blank"
                    rel="noreferrer"
                    className="apple-focus-ring inline-flex items-center gap-1 text-[#0066cc] hover:underline"
                  >
                    <span>GitHub PR 보기</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            ) : null}

            {doc.metrics.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {doc.metrics.map((metric, idx) => (
                  <div
                    key={`${metric.label}-${idx}`}
                    className="rounded-[11px] border border-[#e0e0e0] bg-[#fafafc] px-4 py-3"
                  >
                    <div className="text-[12px] text-[#7a7a7a]">
                      {metric.label}
                    </div>
                    <div className="mt-1 text-[17px] font-semibold text-[#1d1d1f]">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {doc.review ? <PrReviewPanel review={doc.review} /> : null}
        </div>
      </section>

      {/* Tile 2: Pure White Reading Tile */}
      <section className="w-full bg-[#ffffff] text-[#1d1d1f] py-12 sm:py-16">
        <div className="mx-auto max-w-[980px] px-4 sm:px-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0">
            <MarkdownViewer content={doc.content} />
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-[116px] rounded-[18px] border border-[#e0e0e0] bg-[#fafafc] p-5">
              <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
                목차
              </h2>
              {toc.length === 0 ? (
                <p className="mt-2 text-[14px] text-[#7a7a7a]">
                  섹션이 없습니다.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.43] tracking-[-0.224px]">
                  {toc.map((item) => (
                    <li
                      key={item.id}
                      className={item.level === 3 ? "pl-3" : undefined}
                    >
                      <a
                        href={`#${item.id}`}
                        className="apple-focus-ring block text-[#333333] hover:text-[#0066cc] transition-colors"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
