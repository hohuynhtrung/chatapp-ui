import { memo, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeHighlight from "rehype-highlight";
import { CopyIcon, CheckIcon } from "@/components/Icons";
import copyText from "@/utils/copyText";
import "highlight.js/styles/github-dark.css";

// Khối code luôn có nền tối ở cả hai giao diện, nên dùng màu cố định thay vì màu của theme
function CodeBlock({ children }) {
  const preRef = useRef(null);
  const timer = useRef(null);
  const [status, setStatus] = useState("idle");
  const lang = /language-([\w-]+)/.exec(children?.props?.className ?? "")?.[1];

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    const text = (preRef.current?.textContent ?? "").replace(/\n$/, "");
    setStatus((await copyText(text)) ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const label =
    status === "copied"
      ? "Đã sao chép"
      : status === "failed"
        ? "Không sao chép được"
        : "Sao chép";

  return (
    <div className="overflow-hidden rounded-xl border border-[#30363d] bg-[#0d1117] text-sm">
      <div className="flex items-center justify-between bg-[#161b22] px-3 py-1.5 text-xs text-[#9da7b3]">
        <span>{lang ?? "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 hover:bg-[#21262d] hover:text-[#ffffff]"
        >
          {status === "copied" ? <CheckIcon /> : <CopyIcon />}
          {label}
        </button>
      </div>
      <pre ref={preRef} className="overflow-x-auto p-4 text-[#c9d1d9]">
        {children}
      </pre>
    </div>
  );
}

const components = {
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  a: ({ node, ...props }) => (
    <a {...props} target="_blank" rel="noreferrer noopener" />
  ),
  table: ({ node, ...props }) => (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  ),
};

const Markdown = memo(function Markdown({ children }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[[rehypeHighlight, { ignoreMissing: true }]]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
});

export default Markdown;
