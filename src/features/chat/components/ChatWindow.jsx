import { useEffect, useRef, useState } from "react";
import AddMembersModal from "@/features/chat/components/AddMembersModal";

export default function ChatWindow({ chat }) {
  const { active } = chat;
  const [text, setText] = useState("");
  const [showMembers, setShowMembers] = useState(false);
  const bottomRef = useRef(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [active.messages.length]);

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
      {active.type === "GROUP" && (
        <button className="btn-ghost" onClick={() => setAdding(true)}>
          Thêm người
        </button>
      )}
      <header className="flex items-center gap-2 border-b border-slate-200 bg-white p-3">
        {adding && (
          <AddMembersModal
            group={active}
            contacts={chat.contacts}
            onClose={() => setAdding(false)}
            onAdd={chat.addMembers}
          />
        )}
        <button
          className="btn-ghost md:hidden"
          onClick={() => chat.setActiveId(null)}
        >
          Quay lại
        </button>
        <h2 className="min-w-0 flex-1 truncate font-bold">
          {chat.getTitle(active)}
        </h2>
        {active.type === "GROUP" && (
          <button
            className="btn-ghost"
            onClick={() => setShowMembers(!showMembers)}
          >
            {active.members.length} thành viên
          </button>
        )}
      </header>
      {showMembers && active.type === "GROUP" && (
        <p className="border-b border-slate-200 bg-white px-4 py-2 text-sm">
          {active.members.map((u) => u.name).join(", ")}
        </p>
      )}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {active.messages.map((m) => {
          const mine = m.senderId === chat.me.id;
          return (
            <div
              key={m.id}
              className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
            >
              {!mine && active.type === "GROUP" && (
                <span className="text-xs text-slate-500">
                  {active.members.find((u) => u.id === m.senderId)?.name}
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
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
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
