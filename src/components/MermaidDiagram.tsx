"use client";

import { useEffect, useId, useState } from "react";
import { AlertTriangle, Code2, Eye } from "lucide-react";

interface MermaidDiagramProps {
  chart: string;
}

export default function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const rawId = useId();
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    let active = true;

    async function renderDiagram() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "strict",
          fontFamily:
            '"SF Pro Text", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        });

        const { svg: renderedSvg } = await mermaid.render(diagramId, chart);
        if (active) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Mermaid 다이어그램을 렌더링하지 못했습니다."
          );
        }
      }
    }

    renderDiagram();
    return () => {
      active = false;
    };
  }, [chart, diagramId]);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-[18px] border border-[#e0e0e0] bg-[#ffffff]">
      <div className="flex items-center justify-between border-b border-[#e0e0e0] bg-[#f5f5f7] px-5 py-3 text-[12px] text-[#333333]">
        <span className="font-semibold uppercase tracking-wider text-[#7a7a7a]">
          Architecture Diagram
        </span>
        <button
          type="button"
          onClick={() => setShowSource((prev) => !prev)}
          className="apple-focus-ring apple-pressable inline-flex items-center gap-1.5 rounded-[11px] border-[3px] border-[#f0f0f0] bg-[#fafafc] px-3.5 py-1.5 text-[14px] font-normal leading-[1.43] tracking-[-0.224px] text-[#333333] cursor-pointer"
        >
          {showSource ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>다이어그램 보기</span>
            </>
          ) : (
            <>
              <Code2 className="h-3.5 w-3.5" />
              <span>원본 코드 보기</span>
            </>
          )}
        </button>
      </div>

      {error ? (
        <div className="p-5">
          <div className="mb-3 flex items-center gap-2 rounded-[8px] border border-[#e0e0e0] bg-[#f5f5f7] px-3 py-2 text-[14px] text-[#1d1d1f]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#0066cc]" />
            <span>다이어그램 문법 오류로 원본 코드를 표시합니다: {error}</span>
          </div>
          <pre className="overflow-x-auto rounded-[11px] bg-[#272729] p-4 text-[12px] text-[#ffffff]">
            <code>{chart}</code>
          </pre>
        </div>
      ) : showSource ? (
        <pre className="overflow-x-auto bg-[#272729] p-5 text-[12px] text-[#ffffff]">
          <code>{chart}</code>
        </pre>
      ) : svg ? (
        <div
          className="overflow-x-auto p-6 flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-36 items-center justify-center text-[14px] text-[#7a7a7a]">
          다이어그램 렌더링 중...
        </div>
      )}
    </div>
  );
}
