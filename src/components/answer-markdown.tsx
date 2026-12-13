import { Fragment, createElement, type ReactNode } from "react";

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|~~[^~]+~~|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(pattern).filter(Boolean);
  return parts.map((part, index) => {
    const key = keyPrefix + "-" + index;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return createElement("a", { href: link[2], key, target: "_blank", rel: "noopener noreferrer" }, link[1]);
    if (part.startsWith("**") && part.endsWith("**")) return createElement("strong", { key }, part.slice(2, -2));
    if (part.startsWith("~~") && part.endsWith("~~")) return createElement("del", { key }, part.slice(2, -2));
    if (part.startsWith("`") && part.endsWith("`")) return createElement("code", { key }, part.slice(1, -1));
    if (part.startsWith("*") && part.endsWith("*")) return createElement("em", { key }, part.slice(1, -1));
    return createElement(Fragment, { key }, part);
  });
}

export function AnswerMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let code: string[] = [];
  let inCode = false;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(createElement("p", { key: "p-" + blocks.length }, renderInline(paragraph.join(" "), "p-" + blocks.length)));
    paragraph = [];
  };
  const flushList = () => {
    if (!listType || !list.length) { list = []; listType = null; return; }
    const type = listType;
    blocks.push(createElement(type, { key: "list-" + blocks.length }, ...list.map((item, index) =>
      createElement("li", { key: index }, renderInline(item, "li-" + blocks.length + "-" + index))
    )));
    list = [];
    listType = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      flushParagraph(); flushList();
      if (inCode) {
        blocks.push(createElement("pre", { key: "code-" + blocks.length }, createElement("code", null, code.join("\n"))));
        code = [];
      }
      inCode = !inCode;
      continue;
    }
    if (inCode) { code.push(line); continue; }
    if (!trimmed) { flushParagraph(); flushList(); continue; }

    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      blocks.push(createElement("h" + level, { key: "h-" + blocks.length }, ...renderInline(heading[2], "h-" + blocks.length)));
      continue;
    }
    const quote = trimmed.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph(); flushList();
      blocks.push(createElement("blockquote", { key: "q-" + blocks.length }, ...renderInline(quote[1], "q-" + blocks.length)));
      continue;
    }
    const unordered = trimmed.match(/^[-*+]\s+(.+)$/);
    const ordered = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph();
      const nextType = unordered ? "ul" : "ol";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      list.push((unordered || ordered)![1]);
      continue;
    }
    flushList();
    paragraph.push(trimmed);
  }
  flushParagraph(); flushList();
  if (inCode && code.length) blocks.push(createElement("pre", { key: "code-final" }, createElement("code", null, code.join("\n"))));
  return createElement("div", { className: "answer-markdown" }, ...blocks);
}
