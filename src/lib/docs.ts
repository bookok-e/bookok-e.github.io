import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  CATEGORY_LABELS,
  DOC_CATEGORIES,
  type DocCategory,
  type DocItem,
  type DocMeta,
  type DocMetric,
  type PrMeta,
  type ReviewCommit,
  type ReviewFinding,
  type ReviewMeta,
  type ReviewScoreAxis,
  type TocItem,
  slugifyHeading,
} from "./doc-types";

export {
  CATEGORY_LABELS,
  DOC_CATEGORIES,
  slugifyHeading,
  type DocCategory,
  type DocItem,
  type DocMeta,
  type DocMetric,
  type PrMeta,
  type ReviewCommit,
  type ReviewFinding,
  type ReviewMeta,
  type ReviewScoreAxis,
  type TocItem,
};

const CONTENT_DIR = path.join(process.cwd(), "content");

function normalizeDate(value: unknown): string {
  if (!value) return "1970-01-01";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function isDocCategory(value: string): value is DocCategory {
  return DOC_CATEGORIES.includes(value as DocCategory);
}

function parseReviewMeta(raw: unknown): ReviewMeta | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;

  const scores: ReviewScoreAxis[] = Array.isArray(obj.scores)
    ? obj.scores
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map((item) => ({
          label: String(item.label ?? ""),
          score: Number(item.score ?? 0),
          note: String(item.note ?? ""),
        }))
    : [];

  const findings: ReviewFinding[] = Array.isArray(obj.findings)
    ? obj.findings
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map((item) => {
          const sev = item.severity;
          const severity: ReviewFinding["severity"] =
            sev === "high" || sev === "medium" || sev === "low" ? sev : "low";
          return {
            id: String(item.id ?? ""),
            severity,
            title: String(item.title ?? ""),
            location: String(item.location ?? ""),
            detail: String(item.detail ?? ""),
            fix: String(item.fix ?? ""),
          };
        })
    : [];

  const commits: ReviewCommit[] = Array.isArray(obj.commits)
    ? obj.commits
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map((item) => ({
          sha: String(item.sha ?? ""),
          title: String(item.title ?? ""),
          desc: String(item.desc ?? ""),
        }))
    : [];

  return {
    verdict: typeof obj.verdict === "string" ? obj.verdict : "Reviewed",
    score: typeof obj.score === "number" ? obj.score : Number(obj.score ?? 0),
    ciStatus: typeof obj.ciStatus === "string" ? obj.ciStatus : undefined,
    contractNotice:
      typeof obj.contractNotice === "string" ? obj.contractNotice : undefined,
    highlights: Array.isArray(obj.highlights)
      ? obj.highlights.map(String)
      : [],
    aiSummary: typeof obj.aiSummary === "string" ? obj.aiSummary : undefined,
    scores,
    findings,
    commits,
  };
}

function parseDocFile(category: DocCategory, file: string): DocItem {
  const slug = file.replace(/\.md$/, "");
  const filePath = path.join(CONTENT_DIR, category, file);
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  const resolvedCategory =
    typeof data.category === "string" && isDocCategory(data.category)
      ? data.category
      : category;

  return {
    slug,
    category: resolvedCategory,
    title: typeof data.title === "string" ? data.title : slug,
    date: normalizeDate(data.date),
    status: typeof data.status === "string" ? data.status : "approved",
    summary: typeof data.summary === "string" ? data.summary : "",
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    author: typeof data.author === "string" ? data.author : undefined,
    risk:
      data.risk === "low" ||
      data.risk === "medium" ||
      data.risk === "high" ||
      data.risk === "critical"
        ? data.risk
        : undefined,
    pr: data.pr && typeof data.pr === "object" ? (data.pr as PrMeta) : undefined,
    review: parseReviewMeta(data.review),
    metrics: Array.isArray(data.metrics) ? (data.metrics as DocMetric[]) : [],
    repoPath: `content/${category}/${file}`,
    content,
  };
}

export function getAllDocs(): DocMeta[] {
  const docs: DocMeta[] = [];

  for (const category of DOC_CATEGORIES) {
    const dirPath = path.join(CONTENT_DIR, category);
    if (!fs.existsSync(dirPath)) continue;

    const files = fs
      .readdirSync(dirPath)
      .filter(
        (file) =>
          file.endsWith(".md") &&
          !file.startsWith("TEMPLATE-") &&
          file.toLowerCase() !== "readme.md"
      );

    for (const file of files) {
      const { content: _content, ...meta } = parseDocFile(category, file);
      docs.push(meta);
    }
  }

  return docs.sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return (b.pr?.number ?? 0) - (a.pr?.number ?? 0);
  });
}

export function getDocBySlug(category: string, slug: string): DocItem | null {
  if (!isDocCategory(category)) return null;
  const file = `${slug}.md`;
  if (file.startsWith("TEMPLATE-") || file.toLowerCase() === "readme.md") {
    return null;
  }

  const filePath = path.join(CONTENT_DIR, category, file);
  if (!fs.existsSync(filePath)) return null;

  return parseDocFile(category, file);
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const toc: TocItem[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/#+\s*$/, "").trim();
    const id = slugifyHeading(text);
    if (id) {
      toc.push({ level, text, id });
    }
  }

  return toc;
}
