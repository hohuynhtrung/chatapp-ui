import { Link } from "react-router-dom";
import Avatar from "@/components/Avatar";
import routes from "@/config/routes";
import { logout } from "@/services/authService";
import UserSearch from "@/features/chat/components/UserSearch";
import UserCode from "@/features/chat/components/UserCode";

const rowClass =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left hover:bg-canvas";

export default function Sidebar({ chat, onCreateGroup }) {
  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-brand">Tin nhắn</h1>
        <button className="btn-ghost" onClick={onCreateGroup}>
          Tạo nhóm
        </button>
      </header>

      <UserSearch
        actionLabel="Nhắn tin"
        onSelect={(u) => chat.openDirect(u.id)}
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        {chat.list.map((c) => (
          <button
            key={c.id}
            onClick={() => chat.setActiveId(c.id)}
            className={`${rowClass} ${chat.active?.id === c.id ? "bg-brand-soft" : ""}`}
          >
            <Avatar
              name={chat.getTitle(c)}
              online={
                c.type === "DIRECT" && chat.online.has(chat.getPeer(c)?.id)
              }
            />
            <span className="min-w-0">
              {c.unread > 0 && (
                <span className="ml-auto rounded-full bg-brand px-2 text-xs font-bold text-white">
                  {c.unread > 99 ? "99+" : c.unread}
                </span>
              )}
              <span className="block truncate font-medium">
                {chat.getTitle(c)}
              </span>
              <span className="block truncate text-sm text-slate-500">
                {c.lastMessage?.content ?? "Chưa có tin nhắn"}
              </span>
            </span>
          </button>
        ))}
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{chat.me.name}</p>
          <UserCode code={chat.me.code} />
        </div>
        <Link className="btn-ghost" to={routes.login} onClick={logout}>
          Đăng xuất
        </Link>
      </footer>
    </div>
  );
}
