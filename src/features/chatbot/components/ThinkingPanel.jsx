import { useLayoutEffect, useRef, useState } from "react";
import TypedText from "@/features/chatbot/components/TypedText";

const WINDOW = 96; // chiều cao khung, khớp với h-24
const fade = "linear-gradient(to bottom, transparent, black 40%)";

export default function ThinkingPanel({ lines = [] }) {
  const innerRef = useRef(null);
  const [shift, setShift] = useState(0);

  // dòng mới làm nội dung dài ra thì đẩy nội dung lên để dòng mới nằm sát đáy khung
  useLayoutEffect(() => {
    const el = innerRef.current;
    const update = () => setShift(Math.max(0, el.offsetHeight - WINDOW));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [lines.length]);

  return (
    <div
      className="h-24 overflow-hidden border-l-2 border-brand/30 pl-3 text-sm text-slate-500"
      style={shift > 0 ? { maskImage: fade, WebkitMaskImage: fade } : undefined}
    >
      <div
        ref={innerRef}
        className="space-y-2 transition-transform duration-500 ease-out"
        style={{ transform: `translateY(-${shift}px)` }}
      >
        {lines.length === 0 && (
          <p className="animate-pulse">Đang suy nghĩ...</p>
        )}
        {lines.map((line, i) => {
          const distance = lines.length - 1 - i;
          return (
            <p
              key={line.id}
              className={`transition-opacity duration-500 ${
                distance === 0
                  ? "opacity-100"
                  : distance === 1
                    ? "opacity-50"
                    : "opacity-25"
              }`}
            >
              <TypedText text={line.text} animate={distance === 0} />
            </p>
          );
        })}
      </div>
    </div>
  );
}
