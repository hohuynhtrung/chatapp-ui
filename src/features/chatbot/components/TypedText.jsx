import { useEffect, useState } from "react";

const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// animate = true: gõ từng chữ; false: hiện đủ ngay (dòng cũ, hoặc người dùng tắt hiệu ứng)
export default function TypedText({ text, animate }) {
  const [count, setCount] = useState(() =>
    animate && !reduceMotion() ? 0 : text.length,
  );
  const delay = Math.max(12, Math.min(35, 2000 / text.length));

  useEffect(() => {
    if (!animate || reduceMotion()) {
      setCount(text.length);
      return;
    }
    if (count >= text.length) return;
    const timer = setTimeout(() => setCount(count + 1), delay);
    return () => clearTimeout(timer);
  }, [animate, text, count, delay]);

  return (
    <>
      {text.slice(0, count)}
      {animate && count < text.length && (
        <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-slate-500 align-middle" />
      )}
    </>
  );
}
