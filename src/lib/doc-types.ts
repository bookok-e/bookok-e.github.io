export type DocCategory = "pr-reviews" | "designs" | "adrs" | "reports";

export interface DocMetric {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "warn" | "danger";
}

export interface PrMeta {
  number: number;
  repo?: string;
  url?: string;
  state?: "OPEN" | "MERGED" | "CLOSED";
  author?: string;
  branch?: string;
  base?: string;
  issue?: number;
  filesChanged?: number;
  additions?: number;
  deletions?: number;
}

export interface ReviewScoreAxis {
  label: string;
  score: number;
  note: string;
}

export interface ReviewFinding {
  id: string;
  severity: "high" | "medium" | "low";
  title: string;
  location: string;
  detail: string;
  fix: string;
}

export interface ReviewCommit {
  sha: string;
  title: string;
  desc: string;
}

export interface ReviewMeta {
  verdict: string;
  score: number;
  ciStatus?: string;
  contractNotice?: string;
  highlights: string[];
  aiSummary?: string;
  scores: ReviewScoreAxis[];
  findings: ReviewFinding[];
  commits: ReviewCommit[];
}

export interface DocMeta {
  slug: string;
  category: DocCategory;
  title: string;
  date: string;
  status: string;
  summary: string;
  tags: string[];
  author?: string;
  risk?: "low" | "medium" | "high" | "critical";
  pr?: PrMeta;
  review?: ReviewMeta;
  metrics: DocMetric[];
  repoPath: string;
}

export interface DocItem extends DocMeta {
  content: string;
}

export interface TocItem {
  level: 2 | 3;
  text: string;
  id: string;
}

export const DOC_CATEGORIES: DocCategory[] = [
  "pr-reviews",
  "designs",
  "adrs",
  "reports",
];

export const CATEGORY_LABELS: Record<
  DocCategory,
  { label: string; badgeClass: string; description: string }
> = {
  "pr-reviews": {
    label: "PR 리뷰",
    badgeClass: "bg-[#1d1d1f] text-white border-[#1d1d1f]",
    description: "실제 PR 변경 영향, AI 점수, 리뷰 피드백 보고서",
  },
  designs: {
    label: "설계 문서",
    badgeClass: "bg-[#f5f5f7] text-[#1d1d1f] border-[#e0e0e0]",
    description: "시스템 아키텍처, 데이터 흐름, 기능 설계",
  },
  adrs: {
    label: "ADR",
    badgeClass: "bg-[#f5f5f7] text-[#1d1d1f] border-[#e0e0e0]",
    description: "주요 기술 의사결정 기록",
  },
  reports: {
    label: "분석 리포트",
    badgeClass: "bg-[#f5f5f7] text-[#0066cc] border-[#e0e0e0]",
    description: "성능, 보안, 장애 회고 및 감사 리포트",
  },
};

export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
