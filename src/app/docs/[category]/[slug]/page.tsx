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

const METRIC_TONES: Record<string, string> = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warn: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-rose-200 bg-rose-50 text-rose-800",
  neutral: "border-slate-200 bg-slate-50 text-slate-800",
};

export default async function DocDetailPage({ params }: PageProps) {
  const { category, slug } = await params;
  const doc = getDocBySlug(category, slug);

  if (!doc) {
    notFound();
  }

  const toc = extractToc(doc.content);
  const catMeta = CATEGORY_LABELS[doc.category];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>목록으로</span>
          </Link>
          <span>/</span>
          <span>{catMeta.label}</span>
          <span>/</span>
          <span className="truncate font-mono text-xs text-slate-700">
            {doc.slug}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-600">
          <FileCode2 className="h-3.5 w-3.5 text-slate-400" />
          {doc.repoPath}
        </span>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${catMeta.badgeClass}`}
          >
            {catMeta.label}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {doc.status}
          </span>
          {doc.risk && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              Risk: {doc.risk}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {doc.title}
        </h1>

        {doc.summary && (
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            {doc.summary}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {doc.date}
          </span>
          {doc.author && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {doc.author}
            </span>
          )}
          {doc.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {doc.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-slate-100 px-2 py-0.5 text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {doc.pr && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs text-slate-700">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-900">
                <GitPullRequest className="h-4 w-4 text-indigo-600" />
                PR #{doc.pr.number}
                {doc.pr.repo ? ` (${doc.pr.repo})` : ""}
              </span>
              {doc.pr.branch && (
                <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                  <GitBranch className="h-3.5 w-3.5" />
                  {doc.pr.branch} → {doc.pr.base || "main"}
                </span>
              )}
              {(doc.pr.filesChanged !== undefined ||
                doc.pr.additions !== undefined ||
                doc.pr.deletions !== undefined) && (
                <span className="font-mono">
                  {doc.pr.filesChanged !== undefined
                    ? `${doc.pr.filesChanged} files `
                    : ""}
                  {doc.pr.additions !== undefined ? (
                    <span className="text-emerald-700">
                      +{doc.pr.additions}{" "}
                    </span>
                  ) : null}
                  {doc.pr.deletions !== undefined ? (
                    <span className="text-rose-700">-{doc.pr.deletions}</span>
                  ) : null}
                </span>
              )}
            </div>
            {doc.pr.url && (
              <a
                href={doc.pr.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-700 hover:underline"
              >
                <span>GitHub PR 보기</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}

        {doc.metrics.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {doc.metrics.map((metric, idx) => (
              <div
                key={`${metric.label}-${idx}`}
                className={`rounded-2xl border px-4 py-3 ${
                  METRIC_TONES[metric.tone || "neutral"] || METRIC_TONES.neutral
                }`}
              >
                <div className="text-xs opacity-80">{metric.label}</div>
                <div className="mt-1 text-lg font-bold">{metric.value}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <MarkdownViewer content={doc.content} />
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              목차
            </h2>
            {toc.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">섹션이 없습니다.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {toc.map((item) => (
                  <li
                    key={item.id}
                    className={item.level === 3 ? "pl-3" : undefined}
                  >
                    <a
                      href={`#${item.id}`}
                      className="block text-slate-600 hover:text-indigo-600 transition-colors"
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
    </div>
  );
}
