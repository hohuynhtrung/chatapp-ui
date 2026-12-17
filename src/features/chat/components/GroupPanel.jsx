import { useState } from "react";
import AddMembersModal from "@/features/chat/components/AddMembersModal";

export default function GroupPanel({ group, chat }) {
  const [name, setName] = useState(group.name);
  const [adding, setAdding] = useState(false);
  const isOwner = group.ownerId === chat.me.id;

  const rename = (e) => {
    e.preventDefault();
    if (name.trim()) chat.renameGroup(group.id, name.trim());
  };

  return (
    <div className="max-h-64 space-y-2 overflow-y-auto border-b border-slate-200 bg-white p-3 text-sm">
      {isOwner && (
        <form onSubmit={rename} className="flex gap-2">
          <input
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="btn">Đổi tên</button>
        </form>
      )}
      {group.members.map((u) => (
        <div key={u.id} className="flex items-center justify-between">
          <span>
            {u.name}
            {u.id === group.ownerId && " (Trưởng nhóm)"}
          </span>
          {isOwner && u.id !== chat.me.id && (
            <button
              className="btn-ghost"
              onClick={() =>
                window.confirm(`Xóa ${u.name}?`) &&
                chat.removeMember(group.id, u.id)
              }
            >
              Xóa
            </button>
          )}
        </div>
      ))}
      <div className="flex justify-between">
        {isOwner && (
          <button className="btn-ghost" onClick={() => setAdding(true)}>
            Thêm người
          </button>
        )}
        <button
          className="btn-ghost"
          onClick={() =>
            window.confirm("Rời nhóm?") && chat.leaveGroup(group.id)
          }
        >
          Rời nhóm
        </button>
      </div>
      {adding && (
        <AddMembersModal
          group={group}
          contacts={chat.contacts}
          onClose={() => setAdding(false)}
          onAdd={chat.addMembers}
        />
      )}
    </div>
  );
}
