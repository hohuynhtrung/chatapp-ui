import { useEffect, useRef, useState } from "react";
import { CopyIcon, CheckIcon } from "@/components/Icons";

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // dự phòng khi trình duyệt chặn clipboard
    const input = document.createElement("textarea");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    input.remove();
    return ok;
  }
};

export default function UserCode({ code }) {
  const [status, setStatus] = useState("idle");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!code) return null;

  const handleCopy = async () => {
    setStatus((await copyText(code)) ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const label = status === "copied" ? "Đã sao chép" : "Sao chép ID";

  return (
    <div className="flex items-center gap-1 text-sm whitespace-nowrap text-slate-500">
      <span>ID: {code.slice(0, 5)}...</span>
      <button
        type="button"
        onClick={handleCopy}
        title={label}
        aria-label={label}
        className="grid size-6 shrink-0 cursor-pointer place-items-center rounded text-brand hover:bg-brand-soft"
      >
        {status === "copied" ? <CheckIcon /> : <CopyIcon />}
      </button>
      {status === "failed" && (
        <span className="text-red-600">Không sao chép được</span>
      )}
    </div>
  );
}
