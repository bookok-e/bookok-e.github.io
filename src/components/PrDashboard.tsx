"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  GitBranch,
  GitPullRequest,
} from "lucide-react";
import type { DocMeta, ReviewFinding } from "@/lib/doc-types";

interface PrDashboardProps {
  prs: DocMeta[];
}

export default function PrDashboard({ prs }: PrDashboardProps) {
  const sortedPrs = useMemo(
    () =>
      [...prs].sort(
        (a, b) => (b.pr?.number ?? 0) - (a.pr?.number ?? 0)
      ),
    [prs]
  );

  const [selectedSlug, setSelectedSlug] = useState<string>(
    sortedPrs[0]?.slug ?? ""
  );
  const [severityFilter, setSeverityFilter] = useState<
    "all" | ReviewFinding["severity"]
  >("all");

  const activePr =
    sortedPrs.find((p) => p.slug === selectedSlug) ?? sortedPrs[0];

  if (!activePr || !activePr.pr) {
    return null;
  }

  const review = activePr.review;
  const findings = review?.findings ?? [];
  const filteredFindings =
    severityFilter === "all"
      ? findings
      : findings.filter((f) => f.severity === severityFilter);

  const mediumCount = findings.filter((f) => f.severity === "medium").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const highCount = findings.filter((f) => f.severity === "high").length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
      <div className="mx-auto max-w-[980px] text-center">
        <p className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#2997ff]">
          Real PR Dashboard
        </p>
        <h2 className="mt-2 font-display text-[34px] sm:text-[40px] font-semibold leading-[1.1] tracking-normal text-[#ffffff]">
          실제 PR 변경사항 &amp; AI 코드 리뷰
        </h2>
        <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#cccccc]">
          <code className="rounded bg-[#2a2a2c] px-2 py-0.5 font-mono text-[14px] text-[#ffffff]">
            bookok-e/bookok-api
          </code>{" "}
          저장소의 실제 PR을 기준으로 주요 변경사항, 5축 AI 정량 평가, 개선
          피드백을 한 화면에서 확인합니다.
        </p>

        <div
          role="tablist"
          aria-label="PR 선택"
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          {sortedPrs.map((item) => {
            const isSelected = item.slug === activePr.slug;
            const prState = item.pr?.state ?? item.status.toUpperCase();
            return (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedSlug(item.slug);
                  setSeverityFilter("all");
                }}
                className={`apple-focus-ring apple-pressable inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[14px] font-normal leading-[1.29] tracking-[-0.224px] cursor-pointer ${
                  isSelected
                    ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                    : "bg-[#2a2a2c] text-[#ffffff] border border-[#ffffff]/15 hover:border-[#2997ff]"
                }`}
              >
                <GitPullRequest className="h-4 w-4 shrink-0" />
                <span className="font-semibold">PR #{item.pr?.number}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-[-0.08px] ${
                    isSelected
                      ? "bg-[#f5f5f7] text-[#1d1d1f]"
                      : "bg-[#252527] text-[#cccccc]"
                  }`}
                >
                  {prState}
                </span>
                {item.review ? (
                  <span
                    className={`font-mono text-[12px] ${
                      isSelected ? "text-[#0066cc]" : "text-[#2997ff]"
                    }`}
                  >
                    {item.review.score}/100
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 rounded-[18px] border border-[#ffffff]/10 bg-[#2a2a2c] p-6 sm:p-8">
        {/* Selected PR Header */}
        <div className="flex flex-col gap-6 border-b border-[#ffffff]/10 pb-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[12px] font-normal leading-none tracking-[-0.12px] text-[#cccccc]">
              <span className="rounded-full bg-[#252527] px-3 py-1 font-mono text-[#ffffff]">
                {activePr.pr.repo ?? "bookok-e/bookok-api"}#{activePr.pr.number}
              </span>
              <span className="rounded-full border border-[#ffffff]/20 px-2.5 py-1 text-[#ffffff] font-semibold">
                {activePr.pr.state ?? activePr.status.toUpperCase()}
              </span>
              {activePr.pr.issue ? (
                <span>이슈 #{activePr.pr.issue}</span>
              ) : null}
              {activePr.pr.branch ? (
                <span className="inline-flex items-center gap-1 font-mono text-[#cccccc]">
                  <GitBranch className="h-3.5 w-3.5" />
                  {activePr.pr.branch} → {activePr.pr.base ?? "main"}
                </span>
              ) : null}
              {activePr.pr.author ? (
                <span>작성자 {activePr.pr.author}</span>
              ) : null}
              <span>{activePr.date}</span>
            </div>

            <h3 className="font-display text-[24px] sm:text-[28px] font-semibold leading-[1.14] tracking-[-0.28px] text-[#ffffff]">
              {activePr.title}
            </h3>

            <p className="max-w-3xl text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#cccccc]">
              {activePr.summary}
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
            {review ? (
              <div className="rounded-[18px] border border-[#ffffff]/15 bg-[#252527] px-5 py-3 text-left lg:text-right">
                <div className="text-[12px] font-normal leading-none tracking-[-0.12px] text-[#cccccc]">
                  {review.verdict}
                </div>
                <div className="mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.28px] text-[#ffffff]">
                  {review.score}{" "}
                  <span className="text-[14px] font-normal text-[#cccccc]">
                    / 100
                  </span>
                </div>
              </div>
            ) : null}

            {review?.ciStatus ? (
              <div className="inline-flex items-center gap-1.5 text-[12px] font-normal leading-none tracking-[-0.12px] text-[#cccccc]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2997ff]" />
                <span>{review.ciStatus}</span>
              </div>
            ) : null}

            <div className="font-mono text-[12px] text-[#cccccc]">
              {activePr.pr.filesChanged ?? 0} files · +
              {(activePr.pr.additions ?? 0).toLocaleString()} / -
              {(activePr.pr.deletions ?? 0).toLocaleString()}
            </div>
          </div>
        </div>

        {review?.contractNotice ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[11px] border border-[#2997ff]/40 bg-[#252527] px-4 py-3 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#ffffff]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#2997ff]" />
              <span>{review.contractNotice}</span>
            </div>
            <Link
              href={`/docs/${activePr.category}/${activePr.slug}/`}
              className="apple-focus-ring shrink-0 text-[#2997ff] hover:underline"
            >
              계약 상세 보기 →
            </Link>
          </div>
        ) : null}

        {/* Highlights + 5-Axis AI Evaluation */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-[18px] border border-[#ffffff]/10 bg-[#252527] p-6 space-y-4">
            <h4 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#ffffff]">
              주요 변경사항
            </h4>
            <ul className="space-y-3">
              {(review?.highlights ?? []).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#cccccc]"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2a2a2c] text-[12px] font-semibold text-[#2997ff]">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {review?.aiSummary ? (
              <div className="border-t border-[#ffffff]/10 pt-4">
                <div className="text-[12px] font-semibold tracking-[-0.12px] text-[#2997ff]">
                  AI 종합 평가
                </div>
                <p className="mt-1.5 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#cccccc]">
                  {review.aiSummary}
                </p>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-6 rounded-[18px] border border-[#ffffff]/10 bg-[#252527] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#ffffff]">
                AI 기반 5축 평가
              </h4>
              {review ? (
                <span className="font-mono text-[14px] font-semibold text-[#2997ff]">
                  {review.score} / 100
                </span>
              ) : null}
            </div>

            <div className="space-y-3.5">
              {(review?.scores ?? []).map((axis) => (
                <div key={axis.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[14px] leading-[1.29] tracking-[-0.224px]">
                    <span className="font-semibold text-[#ffffff]">
                      {axis.label}
                    </span>
                    <span className="font-mono font-semibold text-[#2997ff]">
                      {axis.score}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2a2a2c]">
                    <div
                      className="h-full rounded-full bg-[#2997ff]"
                      style={{ width: `${axis.score}%` }}
                    />
                  </div>
                  <p className="text-[12px] font-normal leading-[1.3] tracking-[-0.12px] text-[#cccccc]">
                    {axis.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Feedback & Findings */}
        {findings.length > 0 ? (
          <div className="mt-6 rounded-[18px] border border-[#ffffff]/10 bg-[#252527] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#ffffff]">
                  AI 피드백 &amp; 개선 제안 ({findings.length})
                </h4>
                <p className="mt-1 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#cccccc]">
                  각 항목을 펼쳐 관찰된 영향과 권장 개선 방향을 확인할 수
                  있습니다.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSeverityFilter("all")}
                  className={`apple-focus-ring apple-pressable rounded-full px-3.5 py-1.5 text-[12px] font-normal cursor-pointer ${
                    severityFilter === "all"
                      ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                      : "bg-[#2a2a2c] text-[#cccccc] border border-[#ffffff]/15 hover:text-[#ffffff]"
                  }`}
                >
                  전체 ({findings.length})
                </button>
                {highCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSeverityFilter("high")}
                    className={`apple-focus-ring apple-pressable rounded-full px-3.5 py-1.5 text-[12px] font-normal cursor-pointer ${
                      severityFilter === "high"
                        ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                        : "bg-[#2a2a2c] text-[#cccccc] border border-[#ffffff]/15 hover:text-[#ffffff]"
                    }`}
                  >
                    High ({highCount})
                  </button>
                ) : null}
                {mediumCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSeverityFilter("medium")}
                    className={`apple-focus-ring apple-pressable rounded-full px-3.5 py-1.5 text-[12px] font-normal cursor-pointer ${
                      severityFilter === "medium"
                        ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                        : "bg-[#2a2a2c] text-[#cccccc] border border-[#ffffff]/15 hover:text-[#ffffff]"
                    }`}
                  >
                    Medium ({mediumCount})
                  </button>
                ) : null}
                {lowCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSeverityFilter("low")}
                    className={`apple-focus-ring apple-pressable rounded-full px-3.5 py-1.5 text-[12px] font-normal cursor-pointer ${
                      severityFilter === "low"
                        ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                        : "bg-[#2a2a2c] text-[#cccccc] border border-[#ffffff]/15 hover:text-[#ffffff]"
                    }`}
                  >
                    Low ({lowCount})
                  </button>
                ) : null}
              </div>
            </div>

            <div className="space-y-3">
              {filteredFindings.map((finding, idx) => (
                <details
                  key={finding.id}
                  open={idx === 0}
                  className="group rounded-[11px] border border-[#ffffff]/10 bg-[#2a2a2c] overflow-hidden"
                >
                  <summary className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-[#2a2a2c]/80">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-full border border-[#ffffff]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[-0.08px] text-[#2997ff]">
                        {finding.severity}
                      </span>
                      <span className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#ffffff]">
                        {finding.id}. {finding.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px] font-mono text-[#cccccc]">
                      <span>{finding.location}</span>
                      <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </div>
                  </summary>
                  <div className="border-t border-[#ffffff]/10 px-4 py-3.5 space-y-3 text-[14px] leading-[1.43] tracking-[-0.224px]">
                    <div>
                      <div className="text-[12px] font-semibold text-[#ffffff]">
                        관찰 및 영향
                      </div>
                      <p className="mt-1 text-[#cccccc]">{finding.detail}</p>
                    </div>
                    <div className="rounded-[8px] border border-[#ffffff]/10 bg-[#252527] p-3">
                      <div className="text-[12px] font-semibold text-[#2997ff]">
                        권장 개선 방향
                      </div>
                      <p className="mt-1 text-[#ffffff]">{finding.fix}</p>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        ) : null}

        {/* Bottom CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={`/docs/${activePr.category}/${activePr.slug}/`}
            className="apple-focus-ring apple-pressable inline-flex items-center justify-center rounded-full bg-[#0066cc] px-[22px] py-[11px] text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#ffffff]"
          >
            전체 리뷰 보고서 보기
          </Link>
          {activePr.pr.url ? (
            <a
              href={activePr.pr.url}
              target="_blank"
              rel="noreferrer"
              className="apple-focus-ring inline-flex items-center gap-1 text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#2997ff] hover:underline"
            >
              <span>GitHub PR #{activePr.pr.number} 열기</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
