"use client";

import { isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { InlineChart } from "./inline-chart";

function extractText(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(extractText).join("");
  return "";
}

function isChartJsonElement(node: React.ReactNode): boolean {
  if (!isValidElement(node)) return false;
  const props = node.props as { className?: string };
  return /language-chart-json/.test(props.className ?? "");
}

const components: Components = {
  p: ({ children }) => (
    <p className="mb-2 text-sm leading-relaxed text-[#E8E8F0]">{children}</p>
  ),
  strong: ({ children }) => <strong className="text-white">{children}</strong>,
  h1: ({ children }) => (
    <h1 className="mt-3 mb-1.5 text-base font-semibold text-white">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-3 mb-1.5 text-base font-semibold text-white">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-3 mb-1.5 text-sm font-semibold text-white">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-3 mb-1.5 text-sm font-semibold text-white">{children}</h4>
  ),
  ul: ({ children }) => (
    <ul className="mb-2 list-disc space-y-1 pl-5 text-sm">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-2 list-decimal space-y-1 pl-5 text-sm">{children}</ol>
  ),
  li: ({ children }) => <li className="text-[#C9CBDA]">{children}</li>,
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto">
      <table className="border-collapse text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-[#262A3D] px-2 py-1.5 text-left font-mono text-[10px] text-[#9CA3B8]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[#1C1F2E] px-2 py-1.5 text-[#C9CBDA]">{children}</td>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[#7C3AED] pl-3 text-[#9CA3B8]">
      {children}
    </blockquote>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-[#7C3AED] underline">
      {children}
    </a>
  ),
  code(props) {
    const { className, children } = props as { className?: string; children?: React.ReactNode };
    const isChartJson = /language-chart-json/.test(className ?? "");
    if (isChartJson) {
      return <InlineChart raw={extractText(children).trim()} />;
    }
    const isBlock = /language-/.test(className ?? "");
    if (isBlock) {
      return (
        <code className={`block whitespace-pre-wrap font-mono text-[12px] text-[#C4B5FD] ${className ?? ""}`}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-[#1C1F2E] px-1 font-mono text-[12px] text-[#C4B5FD]">
        {children}
      </code>
    );
  },
  pre: ({ children }) => {
    // chart-json blocks render their own card via InlineChart — skip the
    // default <pre> wrapper so the chart isn't nested inside a code box.
    if (isChartJsonElement(children)) return <>{children}</>;
    return <pre className="my-2 overflow-x-auto rounded-md bg-[#1C1F2E] p-2">{children}</pre>;
  },
};

export function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="markdown-message">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
