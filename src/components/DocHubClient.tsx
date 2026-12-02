"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Tag,
  Calendar,
  GitPullRequest,
  ArrowUpRight,
  X,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  DOC_CATEGORIES,
  type DocCategory,
  type DocMeta,
} from "@/lib/doc-types";

interface DocHubClientProps {
  docs: DocMeta[];
}

const RISK_BADGES: Record<
  NonNullable<DocMeta["risk"]>,
  { label: string; className: string }
> = {
  low: {
    label: "Risk: Low",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  medium: {
    label: "Risk: Medium",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  high: {
    label: "Risk: High",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  critical: {
    label: "Risk: Critical",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

const METRIC_TONES: Record<string, string> = {
  good: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warn: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function DocHubClient({ docs }: DocHubClientProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | DocCategory
  >("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tagCounts = new Map<string, number>();
    for (const doc of docs) {
      for (const tag of doc.tags) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
  }, [docs]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((doc) => {
      if (selectedCategory !== "all" && doc.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !doc.tags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        doc.title,
        doc.summary,
        doc.tags.join(" "),
        doc.pr?.number ? `pr #${doc.pr.number} ${doc.pr.number}` : "",
        doc.repoPath,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [docs, query, selectedCategory, selectedTag]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목, 요약, 태그, PR 번호로 검색 (예: 142, architecture, mermaid)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              전체 ({docs.length})
            </button>
            {DOC_CATEGORIES.map((category) => {
              const count = docs.filter((d) => d.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === category
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {CATEGORY_LABELS[category].label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Tag className="h-3.5 w-3.5" />
              태그:
            </span>
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {selectedTag && (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
              >
                <X className="h-3 w-3" />
                초기화
              </button>
            )}
          </div>
        )}
      </div>

      {filteredDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            조건에 맞는 문서가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            검색어나 카테고리/태그 필터를 초기화해 보세요.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredDocs.map((doc) => {
            const catMeta = CATEGORY_LABELS[doc.category];
            const riskMeta = doc.risk ? RISK_BADGES[doc.risk] : null;

            return (
              <Link
                key={`${doc.category}-${doc.slug}`}
                href={`/docs/${doc.category}/${doc.slug}/`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {doc.status}
                    </span>
                    {riskMeta && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${riskMeta.className}`}
                      >
                        {riskMeta.label}
                      </span>
                    )}
                    {doc.pr?.number && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <GitPullRequest className="h-3.5 w-3.5" />
                        PR #{doc.pr.number}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 flex items-start justify-between gap-2 text-lg font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    <span>{doc.title}</span>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600" />
                  </h2>

                  {doc.summary && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {doc.summary}
                    </p>
                  )}

                  {doc.metrics.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {doc.metrics.slice(0, 3).map((metric, idx) => (
                        <div
                          key={`${metric.label}-${idx}`}
                          className={`rounded-lg border px-2.5 py-1 text-xs ${
                            METRIC_TONES[metric.tone || "neutral"] ||
                            METRIC_TONES.neutral
                          }`}
                        >
                          <span className="opacity-75">{metric.label}: </span>
                          <span className="font-semibold">{metric.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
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
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {doc.date}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
