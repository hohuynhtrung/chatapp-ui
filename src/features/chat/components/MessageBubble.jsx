import { useState } from "react";
import { assetUrl } from "@/utils/assetUrl";
import { formatSize, previewOf } from "@/utils/format";

const act = "cursor-pointer hover:underline";

export default function MessageBubble({
  message: m,
  mine,
  showSender,
  senderName,
  replyName,
  seenLabel,
  onReply,
  onEdit,
  onDelete,
  onMediaLoad,
}) {
  const [open, setOpen] = useState(false);
  const deleted = Boolean(m.deletedAt);
  const time = new Date(m.createdAt).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const stop = (e) => e.stopPropagation();

  return (
    <div
      className={`group flex flex-col ${mine ? "items-end" : "items-start"}`}
    >
      {showSender && (
        <span className="text-xs text-slate-500">{senderName}</span>
      )}
      <div
        onClick={() => !deleted && setOpen(!open)}
        className={`max-w-[75%] space-y-1 rounded-2xl px-4 py-2 wrap-break-word ${
          mine ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-white"
        } ${deleted ? "italic opacity-70" : "cursor-pointer"}`}
      >
        {m.replyTo && (
          <div
            className={`rounded-lg border-l-4 px-2 py-1 text-sm not-italic ${
              mine ? "border-white/60 bg-white/15" : "border-brand bg-canvas"
            }`}
          >
            <p className="font-medium">{replyName}</p>
            <p className="truncate">{previewOf(m.replyTo)}</p>
          </div>
        )}
        {deleted ? (
          "Tin nhắn đã bị thu hồi"
        ) : (
          <>
            {m.fileType === "image" && (
              <a
                href={assetUrl(m.fileUrl)}
                target="_blank"
                rel="noreferrer"
                onClick={stop}
              >
                <img
                  src={assetUrl(m.fileUrl)}
                  alt={m.fileName}
                  onLoad={onMediaLoad}
                  className="max-h-64 rounded-lg"
                />
              </a>
            )}
            {m.fileType === "file" && (
              <a
                href={assetUrl(m.fileUrl)}
                target="_blank"
                rel="noreferrer"
                onClick={stop}
                className="block underline"
              >
                {m.fileName} ({formatSize(m.fileSize)})
              </a>
            )}
            {m.content && <p>{m.content}</p>}
            {m.editedAt && (
              <span className="block text-xs opacity-70">đã chỉnh sửa</span>
            )}
          </>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <time>{time}</time>
        {seenLabel && <span>{seenLabel}</span>}
        {!deleted && (
          <span
            className={`${open ? "inline-flex" : "hidden group-hover:inline-flex"} gap-2 text-brand`}
          >
            <button
              type="button"
              className={act}
              onClick={() => {
                setOpen(false);
                onReply(m);
              }}
            >
              Trả lời
            </button>
            {mine && !m.fileUrl && (
              <button
                type="button"
                className={act}
                onClick={() => {
                  setOpen(false);
                  onEdit(m);
                }}
              >
                Sửa
              </button>
            )}
            {mine && (
              <button
                type="button"
                className={act}
                onClick={() =>
                  window.confirm("Thu hồi tin nhắn này?") && onDelete(m.id)
                }
              >
                Thu hồi
              </button>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
