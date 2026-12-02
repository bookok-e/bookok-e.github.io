import Link from "next/link";
import { getAllDocs } from "@/lib/docs";
import PrDashboard from "@/components/PrDashboard";
import DocHubClient from "@/components/DocHubClient";

export default function HomePage() {
  const docs = getAllDocs();
  const prDocs = docs.filter((d) => d.category === "pr-reviews");
  const openPrCount = prDocs.filter(
    (d) => (d.pr?.state ?? d.status.toUpperCase()) === "OPEN"
  ).length;
  const designCount = docs.filter((d) => d.category === "designs").length;
  const totalFindings = prDocs.reduce(
    (sum, d) => sum + (d.review?.findings.length ?? 0),
    0
  );

  const summaryItems = [
    { label: "대상 PR 리포트", value: `${prDocs.length}건` },
    { label: "진행 중(OPEN) PR", value: `${openPrCount}건` },
    { label: "AI 개선 피드백", value: `${totalFindings}건` },
    { label: "설계 문서", value: `${designCount}건` },
  ];

  return (
    <div>
      {/* Tile 1: Light Hero Tile */}
      <section className="w-full bg-[#ffffff] text-[#1d1d1f] py-12 sm:py-20">
        <div className="mx-auto max-w-[980px] px-4 sm:px-6 text-center">
          <p className="font-display text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#1d1d1f]">
            bookok-e Engineering Hub
          </p>
          <h1 className="mt-3 font-display text-[34px] sm:text-[40px] lg:text-[56px] font-semibold leading-[1.07] tracking-[-0.28px] text-[#1d1d1f]">
            실제 PR 리뷰와 설계를
            <br />
            한눈에 읽는 아카이브.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-display text-[21px] sm:text-[28px] font-normal leading-[1.14] tracking-[0.196px] text-[#333333]">
            순수 Markdown 단일 원본, AI 기반 정량 평가, LLM 맥락 인덱스까지.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#pr-dashboard"
              className="apple-focus-ring apple-pressable inline-flex items-center justify-center rounded-full bg-[#0066cc] px-[22px] py-[11px] text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#ffffff]"
            >
              PR 대시보드 보기
            </a>
            <Link
              href="/llms.txt"
              className="apple-focus-ring apple-pressable inline-flex items-center justify-center rounded-full border border-[#0066cc] bg-[#ffffff] px-[22px] py-[11px] text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-[#0066cc]"
            >
              llms.txt 읽기
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-[#e0e0e0] pt-8 sm:grid-cols-4">
            {summaryItems.map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
                  {item.label}
                </div>
                <div className="mt-1 font-display text-[28px] font-semibold leading-[1.14] tracking-[-0.28px] text-[#1d1d1f]">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tile 2: Dark PR Dashboard Tile */}
      <section
        id="pr-dashboard"
        className="w-full scroll-mt-[96px] bg-[#272729] text-[#ffffff] py-12 sm:py-20"
      >
        <PrDashboard prs={prDocs} />
      </section>

      {/* Tile 3: Parchment Document Explorer Tile */}
      <section
        id="docs-explorer"
        className="w-full scroll-mt-[96px] bg-[#f5f5f7] text-[#1d1d1f] py-12 sm:py-20"
      >
        <DocHubClient docs={docs} />
      </section>
    </div>
  );
}
