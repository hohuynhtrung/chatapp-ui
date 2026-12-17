import { Link } from "react-router-dom";
import Avatar from "@/components/Avatar";
import routes from "@/config/routes";
import { logout } from "@/services/authService";
import UserSearch from "@/features/chat/components/UserSearch";
import UserCode from "@/features/chat/components/UserCode";
import { previewOf } from "@/utils/format";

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
        {chat.list.map((c) => {
          const peer = c.type === "DIRECT" ? chat.getPeer(c) : null;
          return (
            <button
              key={c.id}
              onClick={() => chat.setActiveId(c.id)}
              className={`${rowClass} ${chat.active?.id === c.id ? "bg-brand-soft" : ""}`}
            >
              <Avatar
                name={chat.getTitle(c)}
                src={peer?.avatarUrl}
                online={Boolean(peer) && chat.online.has(peer.id)}
              />
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  {chat.getTitle(c)}
                </span>
                <span className="block truncate text-sm text-slate-500">
                  {c.lastMessage
                    ? previewOf(c.lastMessage)
                    : "Chưa có tin nhắn"}
                </span>
              </span>
              {c.unread > 0 && (
                <span className="ml-auto rounded-full bg-brand px-2 text-xs font-bold text-white">
                  {c.unread > 99 ? "99+" : c.unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <footer className="flex items-center gap-2 border-t border-slate-200 pt-3">
        <Avatar name={chat.me.name} src={chat.me.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="truncate leading-tight font-medium">{chat.me.name}</p>
          <UserCode code={chat.me.code} />
        </div>
        <div className="flex shrink-0 flex-col items-end text-sm">
          <Link
            className="cursor-pointer rounded-lg px-2 py-0.5 font-medium text-brand hover:bg-brand-soft"
            to={routes.profile}
          >
            Hồ sơ
          </Link>
          <Link
            className="cursor-pointer rounded-lg px-2 py-0.5 font-medium text-brand hover:bg-brand-soft"
            to={routes.login}
            onClick={logout}
          >
            Đăng xuất
          </Link>
        </div>
      </footer>
    </div>
  );
}
