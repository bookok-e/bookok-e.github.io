import { FileText, GitPullRequest, Compass, AlertTriangle } from "lucide-react";
import { getAllDocs } from "@/lib/docs";
import DocHubClient from "@/components/DocHubClient";

export default function HomePage() {
  const docs = getAllDocs();
  const prCount = docs.filter((d) => d.category === "pr-reviews").length;
  const designCount = docs.filter((d) => d.category === "designs").length;
  const highRiskCount = docs.filter(
    (d) =>
      d.category === "pr-reviews" &&
      (d.risk === "medium" || d.risk === "high" || d.risk === "critical")
  ).length;

  const stats = [
    {
      label: "전체 문서",
      value: docs.length,
      icon: FileText,
      accent: "text-slate-700 bg-slate-100",
    },
    {
      label: "PR 리뷰 보고서",
      value: prCount,
      icon: GitPullRequest,
      accent: "text-indigo-700 bg-indigo-50",
    },
    {
      label: "설계 문서",
      value: designCount,
      icon: Compass,
      accent: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "주의/고위험 PR",
      value: highRiskCount,
      icon: AlertTriangle,
      accent: "text-amber-700 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            AI Generated Docs · Mermaid Visualization · LLM Context Ready
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            엔지니어링 문서 &amp; PR 리뷰 허브
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            AI가 생성한 PR 리뷰 보고서와 시스템 설계 문서를{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-800">
              content/**/*.md
            </code>{" "}
            단일 원본으로 관리하고, 웹 시각화 및{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-800">
              /llms.txt
            </code>{" "}
            맥락 인덱스로 제공합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {item.label}
                  </span>
                  <span className={`rounded-lg p-1.5 ${item.accent}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <DocHubClient docs={docs} />
    </div>
  );
}
