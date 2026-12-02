"use client";

import { useEffect, useId, useState } from "react";
import { Code2, Eye, AlertTriangle } from "lucide-react";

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
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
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
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-600">
        <span className="font-medium uppercase tracking-wider text-slate-500">
          Mermaid Diagram
        </span>
        <button
          type="button"
          onClick={() => setShowSource((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 transition-colors"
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
        <div className="p-4">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>다이어그램 문법 오류로 원본 코드를 표시합니다: {error}</span>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
            <code>{chart}</code>
          </pre>
        </div>
      ) : showSource ? (
        <pre className="overflow-x-auto bg-slate-900 p-4 text-xs text-slate-100">
          <code>{chart}</code>
        </pre>
      ) : svg ? (
        <div
          className="overflow-x-auto p-5 flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-36 items-center justify-center text-sm text-slate-400">
          다이어그램 렌더링 중...
        </div>
      )}
    </div>
  );
}
