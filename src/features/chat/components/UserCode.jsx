import { useEffect, useRef, useState } from "react";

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

  const label = {
    idle: "Sao chép",
    copied: "Đã sao chép",
    failed: "Không sao chép được",
  }[status];

  return (
    <div className="flex items-center gap-1 text-sm text-slate-500">
      <span title="ID của bạn">ID: {code.slice(0, 5)}...</span>
      <button
        type="button"
        className="btn-ghost px-2 py-0 text-sm"
        onClick={handleCopy}
      >
        {label}
      </button>
    </div>
  );
}
