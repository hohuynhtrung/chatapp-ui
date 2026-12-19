import { useEffect, useRef, useState } from "react";

const SR =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : undefined;

export default function useSpeech({
  lang = "vi-VN",
  onInterim,
  onFinal,
  onError,
}) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const cancelled = useRef(false);
  const handlers = useRef({});

  useEffect(() => {
    handlers.current = { onInterim, onFinal, onError };
  });

  useEffect(
    () => () => {
      handlers.current = {};
      recRef.current?.abort();
    },
    [],
  );

  const start = () => {
    if (!SR || recRef.current) return;
    const rec = new SR();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    cancelled.current = false;

    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      handlers.current.onInterim?.((finalText + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error !== "aborted") handlers.current.onError?.(e.error);
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
      const text = finalText.trim();
      if (text && !cancelled.current) handlers.current.onFinal?.(text);
    };

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
    }
  };

  const stop = () => recRef.current?.stop(); // dừng nghe và vẫn gửi phần đã nghe được
  const abort = () => {
    cancelled.current = true;
    recRef.current?.abort();
  };

  return { supported: Boolean(SR), listening, start, stop, abort };
}
