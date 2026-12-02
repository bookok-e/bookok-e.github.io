"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, GitCommit } from "lucide-react";
import type { ReviewFinding, ReviewMeta } from "@/lib/doc-types";

interface PrReviewPanelProps {
  review: ReviewMeta;
}

export default function PrReviewPanel({ review }: PrReviewPanelProps) {
  const [severityFilter, setSeverityFilter] = useState<
    "all" | ReviewFinding["severity"]
  >("all");

  const filteredFindings =
    severityFilter === "all"
      ? review.findings
      : review.findings.filter((f) => f.severity === severityFilter);

  const highCount = review.findings.filter((f) => f.severity === "high").length;
  const mediumCount = review.findings.filter(
    (f) => f.severity === "medium"
  ).length;
  const lowCount = review.findings.filter((f) => f.severity === "low").length;

  return (
    <div className="space-y-6">
      {review.contractNotice ? (
        <div className="flex items-start gap-3 rounded-[18px] border border-[#0066cc]/30 bg-[#ffffff] px-6 py-4 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#1d1d1f]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" />
          <div>
            <span className="font-semibold text-[#0066cc]">BE 합의 필요: </span>
            <span>{review.contractNotice.replace(/^BE 합의 필요:\s*/, "")}</span>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Highlights & AI Summary */}
        <div className="lg:col-span-6 rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#1d1d1f]">
              주요 변경사항 &amp; AI 총평
            </h2>
            {review.ciStatus ? (
              <span className="inline-flex items-center gap-1 text-[12px] font-normal text-[#333333]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0066cc]" />
                CI 통과
              </span>
            ) : null}
          </div>

          <ul className="space-y-2.5">
            {review.highlights.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#333333]"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f5f5f7] text-[12px] font-semibold text-[#0066cc]">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {review.aiSummary ? (
            <div className="border-t border-[#f0f0f0] pt-4">
              <div className="text-[12px] font-semibold tracking-[-0.12px] text-[#0066cc]">
                {review.verdict} · AI 종합 코멘트
              </div>
              <p className="mt-1.5 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#333333]">
                {review.aiSummary}
              </p>
            </div>
          ) : null}
        </div>

        {/* 5-Axis Evaluation */}
        <div className="lg:col-span-6 rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#1d1d1f]">
              영역별 AI 평가 점수
            </h2>
            <span className="font-mono text-[14px] font-semibold text-[#0066cc]">
              종합 {review.score} / 100
            </span>
          </div>

          <div className="space-y-3.5">
            {review.scores.map((axis) => (
              <div key={axis.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[14px] leading-[1.29] tracking-[-0.224px]">
                  <span className="font-semibold text-[#1d1d1f]">
                    {axis.label}
                  </span>
                  <span className="font-mono font-semibold text-[#0066cc]">
                    {axis.score}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f5f5f7]">
                  <div
                    className="h-full rounded-full bg-[#0066cc]"
                    style={{ width: `${axis.score}%` }}
                  />
                </div>
                <p className="text-[12px] font-normal leading-[1.3] tracking-[-0.12px] text-[#7a7a7a]">
                  {axis.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review Findings */}
      {review.findings.length > 0 ? (
        <div className="rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#1d1d1f]">
                코드 리뷰 지적 및 개선 제안 ({review.findings.length})
              </h2>
              <p className="mt-1 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
                관찰된 영향과 권장 개선 방향을 심각도별로 필터링해 확인하세요.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSeverityFilter("all")}
                className={`apple-focus-ring apple-pressable rounded-full px-3.5 py-1.5 text-[12px] font-normal cursor-pointer ${
                  severityFilter === "all"
                    ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                    : "bg-[#f5f5f7] text-[#333333] border border-[#e0e0e0] hover:border-[#0066cc]"
                }`}
              >
                전체 ({review.findings.length})
              </button>
              {highCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setSeverityFilter("high")}
                  className={`apple-focus-ring apple-pressable rounded-full px-3.5 py-1.5 text-[12px] font-normal cursor-pointer ${
                    severityFilter === "high"
                      ? "bg-[#ffffff] text-[#1d1d1f] border-2 border-[#0071e3]"
                      : "bg-[#f5f5f7] text-[#333333] border border-[#e0e0e0] hover:border-[#0066cc]"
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
                      : "bg-[#f5f5f7] text-[#333333] border border-[#e0e0e0] hover:border-[#0066cc]"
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
                      : "bg-[#f5f5f7] text-[#333333] border border-[#e0e0e0] hover:border-[#0066cc]"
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
                className="group rounded-[11px] border border-[#e0e0e0] bg-[#fafafc] overflow-hidden"
              >
                <summary className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-[#f5f5f7]">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full border border-[#e0e0e0] bg-[#ffffff] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[-0.08px] text-[#0066cc]">
                      {finding.severity}
                    </span>
                    <span className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
                      {finding.id}. {finding.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[12px] text-[#7a7a7a]">
                    <span>{finding.location}</span>
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                  </div>
                </summary>
                <div className="border-t border-[#e0e0e0] bg-[#ffffff] px-4 py-4 space-y-3 text-[14px] leading-[1.43] tracking-[-0.224px]">
                  <div>
                    <div className="text-[12px] font-semibold text-[#1d1d1f]">
                      관찰 및 영향
                    </div>
                    <p className="mt-1 text-[#333333]">{finding.detail}</p>
                  </div>
                  <div className="rounded-[8px] border border-[#e0e0e0] bg-[#f5f5f7] p-3">
                    <div className="text-[12px] font-semibold text-[#0066cc]">
                      권장 개선 방향
                    </div>
                    <p className="mt-1 text-[#1d1d1f]">{finding.fix}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      ) : null}

      {/* Commits Timeline */}
      {review.commits.length > 0 ? (
        <div className="rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#1d1d1f]">
              커밋 히스토리 ({review.commits.length})
            </h2>
          </div>

          <div className="space-y-3">
            {review.commits.map((commit, idx) => (
              <div key={commit.sha} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="mt-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#f5f5f7] text-[#0066cc]">
                    <GitCommit className="h-3.5 w-3.5" />
                  </div>
                  {idx < review.commits.length - 1 ? (
                    <div className="my-1 w-px flex-1 bg-[#e0e0e0]" />
                  ) : null}
                </div>
                <div className="flex-1 rounded-[11px] border border-[#e0e0e0] bg-[#fafafc] p-3.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[5px] border border-[#e0e0e0] bg-[#ffffff] px-2 py-0.5 font-mono text-[12px] text-[#0066cc]">
                      {commit.sha}
                    </span>
                    <span className="text-[14px] font-semibold text-[#1d1d1f]">
                      {commit.title}
                    </span>
                  </div>
                  <p className="text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#333333]">
                    {commit.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
