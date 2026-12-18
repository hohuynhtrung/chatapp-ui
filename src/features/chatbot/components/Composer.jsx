import { useEffect, useRef, useState } from "react";

export default function Composer({ busy, onSend }) {
  const [text, setText] = useState("");
  const ref = useRef(null);

  // ô nhập tự cao theo nội dung, tối đa 200px
  useEffect(() => {
    const el = ref.current;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [text]);

  const submit = () => {
    const content = text.trim();
    if (!content || busy) return;
    setText("");
    onSend(content).catch(() => setText((cur) => cur || content));
  };

  const handleKeyDown = (e) => {
    // không gửi khi đang gõ dấu tiếng Việt
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-3">
      <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 focus-within:border-brand">
        <textarea
          ref={ref}
          rows={1}
          value={text}
          placeholder="Nhắn cho trợ lý AI"
          className="max-h-50 flex-1 resize-none bg-transparent px-2 py-1.5 outline-none"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          className="btn"
          disabled={busy || !text.trim()}
          onClick={submit}
        >
          Gửi
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">
        Trợ lý AI có thể nhầm lẫn. Hãy kiểm tra lại thông tin quan trọng.
      </p>
    </div>
  );
}
