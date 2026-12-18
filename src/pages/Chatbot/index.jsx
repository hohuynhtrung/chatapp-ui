import { useState } from "react";
import useChatbot from "@/features/chatbot/hooks/useChatbot";
import BotSidebar from "@/features/chatbot/components/BotSidebar";
import MessageList from "@/features/chatbot/components/MessageList";
import Composer from "@/features/chatbot/components/Composer";

export default function Chatbot() {
  const bot = useChatbot();
  const [showList, setShowList] = useState(false);
  const title =
    bot.chats.find((c) => c.id === bot.activeId)?.title ??
    "Cuộc trò chuyện mới";

  const select = (id) => {
    bot.select(id);
    setShowList(false);
  };

  return (
    <div className="relative flex h-full">
      <aside
        className={`absolute inset-y-0 left-0 z-10 w-72 border-r border-slate-200 bg-white md:static md:block ${
          showList ? "" : "hidden"
        }`}
      >
        <BotSidebar
          chats={bot.chats}
          activeId={bot.activeId}
          onSelect={select}
          onCreate={() => select(null)}
        />
      </aside>
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 md:hidden">
          <button className="btn-ghost" onClick={() => setShowList(!showList)}>
            Lịch sử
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
