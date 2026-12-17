import { useLayoutEffect, useRef, useState } from "react";
import GroupPanel from "@/features/chat/components/GroupPanel";

export default function ChatWindow({ chat }) {
  const { active } = chat;
  const [text, setText] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const boxRef = useRef(null);
  const offsetRef = useRef(null);
  const loadingRef = useRef(false);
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
  const lastTypingAt = useRef(0);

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

  const loadOlder = async () => {
    if (!active.hasMore || loadingRef.current) return;
    loadingRef.current = true;
    offsetRef.current = boxRef.current.scrollHeight - boxRef.current.scrollTop;
    await chat.loadMore();
    loadingRef.current = false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    setText("");
    try {
      await chat.sendMessage(content);
    } catch {
      setText(content);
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
            <div
              key={m.id}
              className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
            >
              {!mine && active.type === "GROUP" && (
                <span className="text-xs text-slate-500">
                  {active.members.find((u) => u.id === m.senderId)?.name ??
                    "Thành viên cũ"}
                </span>
              )}
              <p
                className={`max-w-[75%] rounded-2xl px-4 py-2 wrap-break-word ${mine ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-white"}`}
              >
                {m.content}
              </p>
              <time className="text-xs text-slate-400">
                {new Date(m.createdAt).toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
              {m.id === lastMineId && (
                <span className="text-xs text-slate-400">
                  {seenCount === 0
                    ? "Đã gửi"
                    : active.type === "DIRECT"
                      ? "Đã xem"
                      : `Đã xem bởi ${seenCount} người`}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {typers.length > 0 && (
        <p className="bg-white px-4 pt-2 text-sm text-slate-500">
          {typers.map((u) => u.name).join(", ")} đang nhập...
        </p>
      )}
      {(e) => {
        setText(e.target.value);
        if (Date.now() - lastTypingAt.current > 2000) {
          lastTypingAt.current = Date.now();
          chat.notifyTyping();
        }
      }}
      <form onSubmit={handleSubmit} className="flex gap-2 bg-white p-3">
        <input
          className="field"
          placeholder="Nhập tin nhắn"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn" disabled={!text.trim()}>
          Gửi
        </button>
      </form>
    </div>
  );
}
