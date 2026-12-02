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
  branch?: string;
  base?: string;
  filesChanged?: number;
  additions?: number;
  deletions?: number;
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
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    description: "PR 변경 영향, 리스크, 체크리스트 보고서",
  },
  designs: {
    label: "설계 문서",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    description: "시스템 아키텍처, 데이터 흐름, 기능 설계",
  },
  adrs: {
    label: "ADR",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    description: "주요 기술 의사결정 기록",
  },
  reports: {
    label: "분석 리포트",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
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
