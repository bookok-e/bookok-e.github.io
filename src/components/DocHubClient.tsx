"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, GitPullRequest, Search, X } from "lucide-react";
import {
  CATEGORY_LABELS,
  DOC_CATEGORIES,
  type DocCategory,
  type DocMeta,
} from "@/lib/doc-types";

interface DocHubClientProps {
  docs: DocMeta[];
}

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
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 space-y-8">
      <div className="mx-auto max-w-[980px] text-center">
        <h2 className="font-display text-[34px] sm:text-[40px] font-semibold leading-[1.1] tracking-normal text-[#1d1d1f]">
          문서 &amp; 리뷰 아카이브
        </h2>
        <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#333333]">
          모든 PR 리뷰, 설계 문서, ADR은 순수 Markdown 원본으로 저장되며
          카테고리·태그·PR 번호로 즉시 탐색할 수 있습니다.
        </p>
      </div>

      {/* Search & Configurator Option Chips */}
      <div className="mx-auto max-w-[980px] space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7a7a]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="문서 제목, 요약, 태그, PR 번호 검색 (예: 6, data4library, architecture)"
            className="apple-focus-ring h-[44px] w-full rounded-full border border-black/[0.08] bg-[#ffffff] pl-12 pr-5 text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#1d1d1f] placeholder:text-[#7a7a7a]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`apple-focus-ring apple-pressable rounded-full bg-[#ffffff] px-4 py-2 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#1d1d1f] cursor-pointer ${
              selectedCategory === "all"
                ? "border-2 border-[#0071e3]"
                : "border border-[#e0e0e0] hover:border-[#0066cc]"
            }`}
          >
            전체 ({docs.length})
          </button>

          {DOC_CATEGORIES.map((category) => {
            const count = docs.filter((d) => d.category === category).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`apple-focus-ring apple-pressable rounded-full bg-[#ffffff] px-4 py-2 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#1d1d1f] cursor-pointer ${
                  active
                    ? "border-2 border-[#0071e3]"
                    : "border border-[#e0e0e0] hover:border-[#0066cc]"
                }`}
              >
                {CATEGORY_LABELS[category].label} ({count})
              </button>
            );
          })}
        </div>

        {allTags.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`apple-focus-ring apple-pressable rounded-full bg-[#ffffff] px-3 py-1.5 text-[12px] font-normal leading-none tracking-[-0.12px] text-[#333333] cursor-pointer ${
                    active
                      ? "border-2 border-[#0071e3] text-[#1d1d1f]"
                      : "border border-[#e0e0e0] hover:border-[#0066cc]"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {selectedTag ? (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="apple-focus-ring inline-flex items-center gap-1 px-2 py-1 text-[12px] font-normal text-[#0066cc] hover:underline cursor-pointer"
              >
                <X className="h-3 w-3" />
                태그 초기화
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Store Utility Card Grid */}
      {filteredDocs.length === 0 ? (
        <div className="mx-auto max-w-[980px] rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-12 text-center">
          <p className="text-[17px] font-semibold text-[#1d1d1f]">
            조건에 맞는 문서가 없습니다.
          </p>
          <p className="mt-1 text-[14px] text-[#7a7a7a]">
            검색어나 카테고리·태그 필터를 변경해 보세요.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => {
            const catMeta = CATEGORY_LABELS[doc.category];
            return (
              <Link
                key={`${doc.category}-${doc.slug}`}
                href={`/docs/${doc.category}/${doc.slug}/`}
                className="apple-focus-ring group flex flex-col justify-between rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 transition-colors hover:border-[#0066cc]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[12px] font-normal leading-none tracking-[-0.12px] ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    {doc.pr?.number ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#e0e0e0] bg-[#f5f5f7] px-2.5 py-0.5 text-[12px] font-normal leading-none text-[#1d1d1f]">
                        <GitPullRequest className="h-3 w-3" />
                        PR #{doc.pr.number}
                      </span>
                    ) : null}
                    {doc.review ? (
                      <span className="rounded-full border border-[#e0e0e0] bg-[#ffffff] px-2.5 py-0.5 font-mono text-[12px] font-semibold leading-none text-[#0066cc]">
                        {doc.review.score}/100
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-4 text-[17px] font-semibold leading-[1.24] tracking-[-0.374px] text-[#1d1d1f] group-hover:text-[#0066cc] transition-colors">
                    {doc.title}
                  </h3>

                  {doc.summary ? (
                    <p className="mt-2 line-clamp-3 text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#333333]">
                      {doc.summary}
                    </p>
                  ) : null}

                  {doc.metrics.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {doc.metrics.slice(0, 2).map((metric, idx) => (
                        <div
                          key={`${metric.label}-${idx}`}
                          className="rounded-[8px] border border-[#e0e0e0] bg-[#fafafc] px-2.5 py-1 text-[12px] leading-[1.29] text-[#333333]"
                        >
                          <span className="text-[#7a7a7a]">
                            {metric.label}:{" "}
                          </span>
                          <span className="font-semibold text-[#1d1d1f]">
                            {metric.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#f0f0f0] pt-4 text-[14px] font-normal leading-[1.43] tracking-[-0.224px]">
                  <span className="text-[#0066cc] group-hover:underline">
                    자세히 보기 &gt;
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#7a7a7a]">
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
