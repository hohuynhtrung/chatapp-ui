import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreIcon } from "@/components/Icons";

const menuItem =
  "w-full cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-canvas";

function ItemMenu({ chat, onPin, onRename, onDelete }) {
  const [pos, setPos] = useState(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const open = pos !== null;

  const toggle = (e) => {
    e.stopPropagation();
    if (open) return setPos(null);
    const r = buttonRef.current.getBoundingClientRect();
    const below = window.innerHeight - r.bottom > 170; // thiếu chỗ phía dưới thì mở lên trên
    setPos({
      right: window.innerWidth - r.right,
      ...(below
        ? { top: r.bottom + 4 }
        : { bottom: window.innerHeight - r.top + 4 }),
    });
  };

  useEffect(() => {
    if (!open) return;
    const close = () => setPos(null);
    const onDown = (e) => {
      if (
        !menuRef.current?.contains(e.target) &&
        !buttonRef.current?.contains(e.target)
      )
        close();
    };
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true); // bắt cả khi danh sách tự cuộn
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const run = (action) => () => {
    setPos(null);
    action();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        title="Tùy chọn"
        aria-label="Tùy chọn"
        aria-expanded={open}
        className={`mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 hover:bg-slate-200 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 ${
          open ? "bg-slate-200 md:opacity-100" : ""
        }`}
      >
        <MoreIcon />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", ...pos }}
            className="z-50 w-40 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
          >
            <button
              role="menuitem"
              className={menuItem}
              onClick={run(() => onPin(chat))}
            >
              {chat.pinned ? "Bỏ ghim" : "Ghim"}
            </button>
            <button
              role="menuitem"
              className={menuItem}
              onClick={run(onRename)}
            >
              Đổi tên
            </button>
            <button
              role="menuitem"
              className={`${menuItem} text-red-600`}
              onClick={run(
                () =>
                  window.confirm(`Xóa "${chat.title}"?`) && onDelete(chat.id),
              )}
            >
              Xóa
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

function ChatItem({ chat, active, onSelect, onPin, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const finished = useRef(false); // tránh lưu hai lần khi vừa nhấn Enter vừa mất focus

  const startEdit = () => {
    finished.current = false;
    setDraft(chat.title);
    setEditing(true);
  };

  const commit = () => {
    if (finished.current) return;
    finished.current = true;
    setEditing(false);
    const title = draft.trim();
    if (title && title !== chat.title) onRename(chat.id, title);
  };

  const cancel = () => {
    finished.current = true;
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return; // đang gõ dấu tiếng Việt
    if (e.key === "Enter") commit();
    if (e.key === "Escape") cancel();
  };

  return (
    <div
      className={`group flex items-center rounded-lg ${active ? "bg-brand-soft" : "hover:bg-canvas"}`}
    >
      {editing ? (
        <input
          autoFocus
          value={draft}
          maxLength={60}
          className="field m-1 min-w-0 flex-1"
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <>
          <button
            onClick={() => onSelect(chat.id)}
            className={`min-w-0 flex-1 cursor-pointer truncate px-3 py-2 text-left ${active ? "font-medium" : ""}`}
          >
            {chat.title}
          </button>
          <ItemMenu
            chat={chat}
            onPin={onPin}
            onRename={startEdit}
            onDelete={onDelete}
          />
        </>
      )}
    </div>
  );
}

export default function BotSidebar({
  chats,
  activeId,
  onSelect,
  onCreate,
  onPin,
  onRename,
  onDelete,
}) {
  const sections = [
    { title: "Đã ghim", items: chats.filter((c) => c.pinned) },
    { title: "Gần đây", items: chats.filter((c) => !c.pinned) },
  ].filter((s) => s.items.length);

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <button className="btn w-full" onClick={onCreate}>
        Cuộc trò chuyện mới
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {sections.map((s) => (
          <section key={s.title} className="mb-3">
            <h2 className="mt-2 mb-1 px-2 text-sm font-medium text-slate-500">
              {s.title}
            </h2>
            <div className="space-y-1">
              {s.items.map((c) => (
                <ChatItem
                  key={c.id}
                  chat={c}
                  active={c.id === activeId}
                  onSelect={onSelect}
                  onPin={onPin}
                  onRename={onRename}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </section>
        ))}
        {!chats.length && (
          <p className="px-2 pt-2 text-sm text-slate-500">
            Chưa có cuộc trò chuyện nào.
          </p>
        )}
      </div>
    </div>
  );
}
