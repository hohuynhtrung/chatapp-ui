import { useState } from "react";
import UserSearch from "@/features/chat/components/UserSearch";

export default function AddMembersModal({ group, contacts, onClose, onAdd }) {
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");

  const isMember = (user) => group.members.some((m) => m.id === user.id);
  const isSelected = (user) => selected.some((u) => u.id === user.id);
  const people = [
    ...selected,
    ...contacts.filter((c) => !isMember(c) && !isSelected(c)),
  ];

  const toggle = (user) =>
    setSelected((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user],
    );

  const handleSelect = (user) => {
    if (isMember(user)) return setError(`${user.name} đã ở trong nhóm`);
    setError("");
    if (!isSelected(user)) toggle(user);
  };

  const handleAdd = async () => {
    try {
      await onAdd(
        group.id,
        selected.map((u) => u.id),
      );
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5">
        <h2 className="text-lg font-bold">Thêm thành viên</h2>
        <UserSearch actionLabel="Chọn" onSelect={handleSelect} />
        <div className="max-h-48 space-y-2 overflow-y-auto">
          {people.map((u) => (
            <label key={u.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isSelected(u)}
                onChange={() => toggle(u)}
              />
              {u.name}
            </label>
          ))}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>
            Hủy
          </button>
          <button
            className="btn"
            disabled={!selected.length}
            onClick={handleAdd}
          >
            Thêm
          </button>
        </div>
      </div>
    </div>
  );
}
