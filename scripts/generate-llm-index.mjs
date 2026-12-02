import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const SITE_URL = "https://bookok-e.github.io";
const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, "content");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

const CATEGORIES = [
  { id: "pr-reviews", label: "PR Review Reports" },
  { id: "designs", label: "Design & Architecture Docs" },
  { id: "adrs", label: "Architecture Decision Records (ADR)" },
  { id: "reports", label: "Analysis & Audit Reports" },
];

function normalizeDate(value) {
  if (!value) return "1970-01-01";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function collectDocs() {
  const docs = [];

  for (const cat of CATEGORIES) {
    const dirPath = path.join(CONTENT_DIR, cat.id);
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
      const slug = file.replace(/\.md$/, "");
      const filePath = path.join(dirPath, file);
      const raw = fs.readFileSync(filePath, "utf8");
      const { data } = matter(raw);

      docs.push({
        slug,
        category: data.category || cat.id,
        title: data.title || slug,
        date: normalizeDate(data.date),
        status: data.status || "approved",
        summary: data.summary || "",
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        author: data.author ? String(data.author) : undefined,
        risk: data.risk ? String(data.risk) : undefined,
        pr: data.pr || undefined,
        review: data.review || undefined,
        metrics: Array.isArray(data.metrics) ? data.metrics : [],
        repoPath: `content/${cat.id}/${file}`,
        url: `${SITE_URL}/docs/${cat.id}/${slug}/`,
      });
    }
  }

  docs.sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return (b.pr?.number ?? 0) - (a.pr?.number ?? 0);
  });
  return docs;
}

function buildLlmsTxt(docs) {
  const lines = [
    "# bookok-e Docs Hub",
    "",
    "> PR 리뷰 보고서, 설계 문서, ADR 및 분석 리포트를 시각화해 모아두는 엔지니어링 문서 허브입니다.",
    `> Site: ${SITE_URL}`,
    "> LLM Context Rule: 전체 구조를 파악할 때 이 파일 또는 `/docs-index.json`을 먼저 읽고, 필요한 문서의 `repoPath`(`content/**/*.md`)만 선택해 원문을 읽으세요.",
    "",
    `Generated at: ${new Date().toISOString()}`,
    `Total documents: ${docs.length}`,
    "",
  ];

  for (const cat of CATEGORIES) {
    const catDocs = docs.filter((d) => d.category === cat.id);
    if (catDocs.length === 0) continue;

    lines.push(`## ${cat.label} (${cat.id})`);
    lines.push("");

    for (const doc of catDocs) {
      const metaParts = [`date: ${doc.date}`, `status: ${doc.status}`];
      if (doc.risk) metaParts.push(`risk: ${doc.risk}`);
      if (doc.pr?.number) {
        const prLabel = doc.pr.repo
          ? `${doc.pr.repo}#${doc.pr.number}`
          : `PR #${doc.pr.number}`;
        metaParts.push(prLabel);
      }
      if (doc.review) {
        const findingsCount = Array.isArray(doc.review.findings)
          ? doc.review.findings.length
          : 0;
        metaParts.push(
          `review: ${doc.review.verdict} (${doc.review.score}/100, findings: ${findingsCount})`
        );
      }
      if (doc.tags.length > 0) metaParts.push(`tags: ${doc.tags.join(", ")}`);

      lines.push(`- [${doc.title}](${doc.url})`);
      lines.push(`  - repoPath: \`${doc.repoPath}\``);
      lines.push(`  - meta: ${metaParts.join(" | ")}`);
      if (doc.summary) {
        lines.push(`  - summary: ${doc.summary}`);
      }
    }

    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  const docs = collectDocs();

  fs.writeFileSync(
    path.join(PUBLIC_DIR, "llms.txt"),
    buildLlmsTxt(docs),
    "utf8"
  );
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "docs-index.json"),
    JSON.stringify(
      {
        siteUrl: SITE_URL,
        generatedAt: new Date().toISOString(),
        total: docs.length,
        docs,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  console.log(`Generated public/llms.txt and public/docs-index.json (${docs.length} docs)`);
}

main();
