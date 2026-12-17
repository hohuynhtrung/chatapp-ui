import { useLayoutEffect, useRef, useState } from "react";
import GroupPanel from "@/features/chat/components/GroupPanel";
import MessageBubble from "@/features/chat/components/MessageBubble";
import { formatSize, previewOf } from "@/utils/format";
import { PaperclipIcon } from "@/components/Icons";

const MAX_FILE = 10 * 1024 * 1024;

function Bar({ text, onCancel }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-canvas px-3 py-2 text-sm">
      <span className="min-w-0 truncate">{text}</span>
      <button
        type="button"
        className="btn-ghost px-2 py-0 text-sm"
        onClick={onCancel}
      >
        Hủy
      </button>
    </div>
  );
}

export default function ChatWindow({ chat }) {
  const { active } = chat;
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [replying, setReplying] = useState(null);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const boxRef = useRef(null);
  const fileRef = useRef(null);
  const offsetRef = useRef(null);
  const loadingRef = useRef(false);
  const lastTypingAt = useRef(0);
  const firstId = active.messages[0]?.id;
  const lastId = active.messages.at(-1)?.id;

  const others = active.members.filter((u) => u.id !== chat.me.id);
  const onlineCount = others.filter((u) => chat.online.has(u.id)).length;
  const status =
    active.type === "DIRECT"
      ? onlineCount
        ? "Đang hoạt động"
        : "Ngoại tuyến"
      : `${onlineCount} thành viên đang hoạt động`;
  const typers = others.filter((u) => chat.typing[`${active.id}:${u.id}`]);
  const lastMineId = active.messages.findLast(
    (m) => m.senderId === chat.me.id,
  )?.id;
  const seenCount = others.filter(
    (u) => u.lastReadMessageId >= lastMineId,
  ).length;
  const seenLabel =
    seenCount === 0
      ? "Đã gửi"
      : active.type === "DIRECT"
        ? "Đã xem"
        : `Đã xem bởi ${seenCount} người`;

  const nameOf = (userId) =>
    userId === chat.me.id
      ? "Bạn"
      : (active.members.find((u) => u.id === userId)?.name ?? "Thành viên cũ");

  // giữ nguyên vị trí đang đọc sau khi chèn tin cũ
  useLayoutEffect(() => {
    if (offsetRef.current === null) return;
    boxRef.current.scrollTop = boxRef.current.scrollHeight - offsetRef.current;
    offsetRef.current = null;
  }, [firstId]);

  // có tin mới thì cuộn xuống cuối
  useLayoutEffect(() => {
    boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [lastId]);

  // ảnh tải xong làm danh sách dài ra, nếu đang ở gần cuối thì cuộn theo
  const keepBottom = () => {
    const el = boxRef.current;
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 400)
      el.scrollTop = el.scrollHeight;
  };

  const loadOlder = async () => {
    if (!active.hasMore || loadingRef.current) return;
    loadingRef.current = true;
    offsetRef.current = boxRef.current.scrollHeight - boxRef.current.scrollTop;
    await chat.loadMore();
    loadingRef.current = false;
  };

  const startReply = (m) => {
    if (editing) setText("");
    setEditing(null);
    setReplying(m);
  };
  const startEdit = (m) => {
    setReplying(null);
    setFile(null);
    setEditing(m);
    setText(m.content);
  };
  const cancelEdit = () => {
    setEditing(null);
    setText("");
  };

  const pickFile = (e) => {
    const picked = e.target.files[0];
    e.target.value = "";
    if (!picked) return;
    if (picked.size > MAX_FILE) return setNotice("File tối đa 10MB");
    setNotice("");
    setFile(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (sending || (!content && !(file && !editing))) return;
    setSending(true);
    try {
      if (editing) {
        await chat.editMessage(editing.id, content);
        setEditing(null);
      } else {
        await chat.sendMessage({ content, file, replyToId: replying?.id });
        setFile(null);
        setReplying(null);
      }
      setText("");
      setNotice("");
    } catch {
      // lỗi đã được hiện ở thông báo chung
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b border-slate-200 bg-white p-3">
        <button
          className="btn-ghost md:hidden"
          onClick={() => chat.setActiveId(null)}
        >
          Quay lại
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold">{chat.getTitle(active)}</h2>
          <p className="text-xs text-slate-500">{status}</p>
        </div>
        {active.type === "GROUP" && (
          <button
            className="btn-ghost"
            onClick={() => setShowPanel(!showPanel)}
          >
            {active.members.length} thành viên
          </button>
        )}
      </header>
      {showPanel && active.type === "GROUP" && (
        <GroupPanel group={active} chat={chat} />
      )}
      <div
        ref={boxRef}
        onScroll={(e) => e.currentTarget.scrollTop < 40 && loadOlder()}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4"
      >
        {active.hasMore && (
          <button className="btn-ghost w-full" onClick={loadOlder}>
            Xem tin cũ hơn
          </button>
        )}
        {active.messages.map((m) => {
          const mine = m.senderId === chat.me.id;
          return (
            <MessageBubble
              key={m.id}
              message={m}
              mine={mine}
              showSender={!mine && active.type === "GROUP"}
              senderName={nameOf(m.senderId)}
              replyName={m.replyTo ? nameOf(m.replyTo.senderId) : ""}
              seenLabel={m.id === lastMineId ? seenLabel : ""}
              onReply={startReply}
              onEdit={startEdit}
              onDelete={chat.deleteMessage}
              onMediaLoad={keepBottom}
            />
          );
        })}
      </div>
      {typers.length > 0 && (
        <p className="bg-white px-4 pt-2 text-sm text-slate-500">
          {typers.map((u) => u.name).join(", ")} đang nhập...
        </p>
      )}
      <form onSubmit={handleSubmit} className="bg-white p-3">
        {editing && <Bar text="Đang sửa tin nhắn" onCancel={cancelEdit} />}
        {replying && (
          <Bar
            text={`Trả lời ${nameOf(replying.senderId)}: ${previewOf(replying)}`}
            onCancel={() => setReplying(null)}
          />
        )}
        {file && (
          <Bar
            text={`Tệp: ${file.name} (${formatSize(file.size)})`}
            onCancel={() => setFile(null)}
          />
        )}
        {notice && <p className="mb-2 text-sm text-red-600">{notice}</p>}
        <div className="flex gap-2">
          <input ref={fileRef} type="file" hidden onChange={pickFile} />
          <button
            type="button"
            title="Đính kèm tệp"
            aria-label="Đính kèm tệp"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-brand hover:bg-brand-soft disabled:opacity-40"
            disabled={Boolean(editing)}
            onClick={() => fileRef.current.click()}
          >
            <PaperclipIcon />
          </button>
          <input
            className="field"
            placeholder="Nhập tin nhắn"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (Date.now() - lastTypingAt.current > 2000) {
                lastTypingAt.current = Date.now();
                chat.notifyTyping();
              }
            }}
          />
          <button className="btn" disabled={sending || (!text.trim() && !file)}>
            {editing ? "Lưu" : "Gửi"}
          </button>
        </div>
      </form>
    </div>
  );
}
