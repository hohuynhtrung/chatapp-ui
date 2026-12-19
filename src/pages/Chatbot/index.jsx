import { useState } from "react";
import useChatbot from "@/features/chatbot/hooks/useChatbot";
import BotSidebar from "@/features/chatbot/components/BotSidebar";
import MessageList from "@/features/chatbot/components/MessageList";
import Composer from "@/features/chatbot/components/Composer";
import { SidebarIcon } from "@/components/Icons";

const isMobile = () => window.innerWidth < 768;

export default function Chatbot() {
  const bot = useChatbot();
  // máy tính: nhớ lựa chọn lần trước; điện thoại: mặc định đóng
  const [open, setOpen] = useState(() => {
    if (isMobile()) return false;
    try {
      return localStorage.getItem("botSidebar") !== "closed";
    } catch {
      return true;
    }
  });
  const title =
    bot.chats.find((c) => c.id === bot.activeId)?.title ??
    "Cuộc trò chuyện mới";

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (isMobile()) return;
    try {
      localStorage.setItem("botSidebar", next ? "open" : "closed");
    } catch {
      // trình duyệt chặn lưu trữ thì chỉ áp dụng cho lần xem này
    }
  };

  const select = (id) => {
    bot.select(id);
    if (isMobile()) setOpen(false);
  };

  const label = open ? "Ẩn thanh bên" : "Hiện thanh bên";

  return (
    <div className="relative flex h-full">
      {open && (
        <div
          className="absolute inset-0 z-10 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      {open && (
        <aside
          id="bot-sidebar"
          className="absolute inset-y-0 left-0 z-20 w-72 border-r border-slate-200 bg-white md:static md:z-auto md:shrink-0"
        >
          <BotSidebar
            chats={bot.chats}
            activeId={bot.activeId}
            onSelect={select}
            onCreate={() => select(null)}
            onPin={bot.togglePin}
            onRename={bot.rename}
            onDelete={bot.remove}
          />
        </aside>
      )}
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2">
          <button
            type="button"
            onClick={toggle}
            title={label}
            aria-label={label}
            aria-expanded={open}
            aria-controls="bot-sidebar"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-600 hover:bg-canvas"
          >
            <SidebarIcon />
          </button>
          <span className="truncate font-medium">{title}</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <MessageList
            messages={bot.messages}
            busy={bot.busy}
            thinking={bot.thinking}
            onPick={bot.send}
          />
        </div>
        {bot.error && (
          <p className="mx-auto w-full max-w-3xl px-4 pb-2 text-sm text-red-600">
            {bot.error}
          </p>
        )}
        <Composer busy={bot.busy} onSend={bot.send} />
      </section>
    </div>
  );
}
