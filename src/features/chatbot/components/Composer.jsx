import { useEffect, useRef, useState } from "react";
import useSpeech from "@/hooks/useSpeech";
import { PaperclipIcon, MicIcon } from "@/components/Icons";
import { formatSize } from "@/utils/format";

const MAX_FILES = 3;
const MAX_SIZE = 8 * 1024 * 1024;
const speechErrors = {
  "not-allowed": "Bạn chưa cấp quyền dùng micro cho trang này",
  "service-not-allowed": "Trình duyệt không cho phép nhận dạng giọng nói",
  "audio-capture": "Không tìm thấy micro",
  network: "Lỗi mạng khi nhận dạng giọng nói",
  "no-speech": "Không nghe thấy giọng nói, hãy thử lại",
};
const iconBtn =
  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-brand hover:bg-brand-soft disabled:opacity-40";
const join = (a, b) => [a, b].filter(Boolean).join(" ");

export default function Composer({ busy, onSend }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState("");
  const ref = useRef(null);
  const fileRef = useRef(null);
  const baseRef = useRef(""); // chữ đã gõ trước khi bấm micro

  // ô nhập tự cao theo nội dung, tối đa 200px
  useEffect(() => {
    const el = ref.current;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [text]);

  const submit = (value = text) => {
    const content = value.trim();
    if ((!content && !files.length) || busy) return;
    speech.abort();
    const sending = files;
    setText("");
    setFiles([]);
    setNotice("");
    onSend(content || "Hãy xem và phân tích các tệp đính kèm.", sending).catch(
      () => {
        setText((cur) => cur || content);
        setFiles((cur) => (cur.length ? cur : sending));
      },
    );
  };

  const speech = useSpeech({
    onInterim: (t) => setText(join(baseRef.current, t)),
    onFinal: (t) => submit(join(baseRef.current, t)), // nói xong là gửi luôn
    onError: (code) =>
      setNotice(speechErrors[code] ?? "Không nhận dạng được giọng nói"),
  });

  const toggleMic = () => {
    if (speech.listening) return speech.stop();
    setNotice("");
    baseRef.current = text.trim();
    speech.start();
  };

  const pickFiles = (e) => {
    const picked = [...e.target.files];
    e.target.value = "";
    if (picked.some((f) => !/\.(csv|xlsx|pdf)$/i.test(f.name)))
      return setNotice("Chỉ nhận tệp CSV, Excel (.xlsx) và PDF");
    if (picked.some((f) => f.size > MAX_SIZE))
      return setNotice("Mỗi tệp tối đa 8MB");
    if (files.length + picked.length > MAX_FILES)
      return setNotice(`Tối đa ${MAX_FILES} tệp cho mỗi tin nhắn`);
    setNotice("");
    setFiles((prev) => [...prev, ...picked]);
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
      {files.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {files.map((f, i) => (
            <span
              key={i}
              className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white py-1 pr-1 pl-2 text-sm"
            >
              {f.name} ({formatSize(f.size)})
              <button
                type="button"
                className="btn-ghost px-2 py-0 text-xs"
                onClick={() =>
                  setFiles((prev) => prev.filter((_, j) => j !== i))
                }
              >
                Bỏ
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-end gap-1 rounded-2xl border border-slate-300 bg-white p-2 focus-within:border-brand">
        <input
          ref={fileRef}
          type="file"
          hidden
          multiple
          accept=".csv,.xlsx,.pdf"
          onChange={pickFiles}
        />
        <button
          type="button"
          className={iconBtn}
          disabled={busy}
          title="Đính kèm CSV, Excel hoặc PDF"
          aria-label="Đính kèm CSV, Excel hoặc PDF"
          onClick={() => fileRef.current.click()}
        >
          <PaperclipIcon />
        </button>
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
          type="button"
          className={`${iconBtn} ${speech.listening ? "animate-pulse bg-red-500/15 text-red-600" : ""}`}
          disabled={busy || !speech.supported}
          title={
            speech.supported
              ? speech.listening
                ? "Dừng và gửi"
                : "Ra lệnh bằng giọng nói"
              : "Trình duyệt này không hỗ trợ nhận dạng giọng nói, hãy dùng Chrome hoặc Edge"
          }
          aria-label="Ra lệnh bằng giọng nói"
          onClick={toggleMic}
        >
          <MicIcon />
        </button>
        <button
          className="btn"
          disabled={busy || (!text.trim() && !files.length)}
          onClick={() => submit()}
        >
          Gửi
        </button>
      </div>
      {speech.listening && (
        <p className="mt-2 text-center text-sm text-red-600">
          Đang nghe... nói xong trợ lý sẽ tự nhận lệnh. Bấm micro để dừng.
        </p>
      )}
      {notice && (
        <p className="mt-2 text-center text-sm text-red-600">{notice}</p>
      )}
      <p className="mt-2 text-center text-xs text-slate-500">
        Trợ lý AI có thể nhầm lẫn. Hãy kiểm tra lại thông tin quan trọng.
      </p>
    </div>
  );
}
