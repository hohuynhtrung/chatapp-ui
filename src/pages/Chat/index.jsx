import { useState } from "react";
import useChat from "@/features/chat/hooks/useChat";
import Sidebar from "@/features/chat/components/Sidebar";
import ChatWindow from "@/features/chat/components/ChatWindow";
import CreateGroupModal from "@/features/chat/components/CreateGroupModal";

export default function Chat() {
  const chat = useChat();
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex h-full bg-canvas">
      <aside
        className={`w-full border-r border-slate-200 bg-white md:block md:w-80 ${chat.active ? "hidden" : ""}`}
      >
        <Sidebar chat={chat} onCreateGroup={() => setCreating(true)} />
      </aside>
      <main
        className={`min-w-0 flex-1 md:block ${chat.active ? "" : "hidden"}`}
      >
        {chat.active ? (
          <ChatWindow key={chat.active.id} chat={chat} />
        ) : (
          <p className="grid h-full place-items-center text-slate-500">
            Chọn một cuộc trò chuyện để bắt đầu.
          </p>
        )}
      </main>
      {creating && (
        <CreateGroupModal
          contacts={chat.contacts}
          onClose={() => setCreating(false)}
          onCreate={chat.createGroup}
        />
      )}
      {chat.error && (
        <p className="fixed top-2 right-2 rounded-lg bg-red-600 px-3 py-2 text-sm text-white">
          {chat.error}
        </p>
      )}
    </div>
  );
}
