import { useState } from "react";
import { getUserByCode } from "@/services/chatService";

export default function UserSearch({ actionLabel, onSelect }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  const search = async () => {
    setResult(null);
    setMessage("");
    if (code.length !== 10) return setMessage("ID gồm 10 ký tự");
    try {
      setResult(await getUserByCode(code));
    } catch (err) {
      setMessage(
        err.status === 404
          ? "Không có người dùng"
          : "Không tìm được, hãy thử lại",
      );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          className="field min-w-0"
          placeholder="Nhập ID người dùng"
          value={code}
          onChange={(e) => {
            setCode(
              e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
                .slice(0, 10),
            );
            setResult(null);
            setMessage("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              search();
            }
          }}
        />
        <button type="button" className="btn" onClick={search}>
          Tìm
        </button>
      </div>
      {result && (
        <div className="flex items-center justify-between gap-2">
          <span className="truncate">{result.name}</span>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onSelect(result)}
          >
            {actionLabel}
          </button>
        </div>
      )}
      {message && <p className="text-sm text-slate-500">{message}</p>}
    </div>
  );
}
