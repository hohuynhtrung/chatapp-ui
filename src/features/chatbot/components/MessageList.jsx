import { useEffect, useRef } from "react";
import ThinkingPanel from "@/features/chatbot/components/ThinkingPanel";

const suggestions = [
  "Giải thích React hooks cho người mới",
  "Viết email xin nghỉ phép",
  "Gợi ý lịch học lập trình trong 1 tháng",
];

export default function MessageList({ messages, busy, thinking, onPick }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, busy]);

  if (!messages.length) {
    return (
      <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center gap-6 px-4 text-center">
        <h2 className="text-3xl font-bold text-brand">
          Bạn muốn hỏi gì hôm nay?
        </h2>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => onPick(s)}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-sm hover:border-brand"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      {messages.map((m) =>
        m.role === "user" ? (
          <div key={m.id} className="flex justify-end">
            <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand-soft px-4 py-2 wrap-break-word whitespace-pre-wrap">
              {m.content}
            </p>
          </div>
        ) : (
          <div key={m.id}>
            <p className="mb-1 text-sm font-bold text-brand">Trợ lý AI</p>
            <p className="wrap-break-word whitespace-pre-wrap">{m.content}</p>
          </div>
        ),
      )}
      {busy && (
        <div>
          <p className="mb-1 text-sm font-bold text-brand">Trợ lý AI</p>
          <ThinkingPanel lines={thinking} />
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
