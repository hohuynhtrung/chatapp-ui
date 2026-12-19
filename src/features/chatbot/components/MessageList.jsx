import { useEffect, useRef } from "react";
import ThinkingPanel from "@/features/chatbot/components/ThinkingPanel";
import Markdown from "@/features/chatbot/components/Markdown";
import ChartView from "@/features/chatbot/components/ChartView";
import { assetUrl } from "@/utils/assetUrl";
import { formatSize } from "@/utils/format";

const suggestions = [
  "Giải thích React hooks cho người mới",
  "Tin công nghệ mới nhất hôm nay",
  "Vẽ một chú mèo phi hành gia trên mặt trăng",
  "Gợi ý lịch học lập trình trong 1 tháng",
];

export default function MessageList({ messages, busy, thinking, onPick }) {
  const bottomRef = useRef(null);
  const scrollBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollBottom();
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
              onClick={() => onPick(s).catch(() => {})}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-sm hover:border-brand"
            >
              {s}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-500">
          Bạn cũng có thể đính kèm tệp CSV, Excel, PDF hoặc bấm micro để ra lệnh
          bằng giọng nói.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      {messages.map((m) =>
        m.role === "user" ? (
          <div key={m.id} className="flex flex-col items-end gap-1">
            {m.attachments?.length > 0 && (
              <div className="flex max-w-[85%] flex-wrap justify-end gap-1">
                {m.attachments.map((a, i) => (
                  <span
                    key={a.id ?? i}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    {a.name} ({formatSize(a.size)})
                  </span>
                ))}
              </div>
            )}
            <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand-soft px-4 py-2 wrap-break-word whitespace-pre-wrap">
              {m.content}
            </p>
          </div>
        ) : (
          <div key={m.id}>
            <p className="mb-1 text-sm font-bold text-brand">Trợ lý AI</p>
            <Markdown>{m.content}</Markdown>
            {m.charts?.map((c, i) => (
              <ChartView key={i} chart={c} />
            ))}
            {m.images?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {m.images.map((src) => (
                  <a
                    key={src}
                    href={assetUrl(src)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      src={assetUrl(src)}
                      alt="Ảnh do Trợ lý AI tạo"
                      onLoad={scrollBottom}
                      className="max-h-96 max-w-full rounded-xl border border-slate-200"
                    />
                  </a>
                ))}
              </div>
            )}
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
