export default function BotSidebar({ chats, activeId, onSelect, onCreate }) {
  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <button className="btn w-full" onClick={onCreate}>
        Cuộc trò chuyện mới
      </button>
      <h2 className="mt-2 px-2 text-sm font-medium text-slate-500">Gần đây</h2>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {chats.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={`w-full cursor-pointer truncate rounded-lg px-3 py-2 text-left ${
              c.id === activeId
                ? "bg-brand-soft font-medium"
                : "hover:bg-canvas"
            }`}
          >
            {c.title}
          </button>
        ))}
      </div>
    </div>
  );
}
