"use client";

import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MermaidDiagram from "./MermaidDiagram";
import { slugifyHeading } from "@/lib/doc-types";

interface MarkdownViewerProps {
  content: string;
}

function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getNodeText).join("");
  }
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return props?.children ? getNodeText(props.children) : "";
  }
  return "";
}

export default function MarkdownViewer({ content }: MarkdownViewerProps) {
  return (
    <article className="prose prose-slate max-w-none prose-headings:scroll-mt-20 prose-a:text-indigo-600 hover:prose-a:text-indigo-500 prose-table:block prose-table:overflow-x-auto">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2({ children }) {
            const id = slugifyHeading(getNodeText(children));
            return <h2 id={id}>{children}</h2>;
          },
          h3({ children }) {
            const id = slugifyHeading(getNodeText(children));
            return <h3 id={id}>{children}</h3>;
          },
          pre({ children }) {
            const child = Array.isArray(children) ? children[0] : children;
            if (
              child &&
              typeof child === "object" &&
              "props" in child &&
              typeof (child as { props?: { className?: string } }).props
                ?.className === "string"
            ) {
              const props = (
                child as {
                  props: { className?: string; children?: ReactNode };
                }
              ).props;
              if (props.className?.includes("language-mermaid")) {
                const chart = getNodeText(props.children).replace(/\n$/, "");
                return <MermaidDiagram chart={chart} />;
              }
            }
            return <pre>{children}</pre>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
