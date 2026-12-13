import { useState } from "react";
import UserSearch from "@/features/chat/components/UserSearch";

export default function CreateGroupModal({ contacts, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [ids, setIds] = useState([]);
  const [added, setAdded] = useState([]);
  const [error, setError] = useState("");

  const people = [
    ...contacts,
    ...added.filter((a) => !contacts.some((c) => c.id === a.id)),
  ];
  const toggle = (id) =>
    setIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const addUser = (user) => {
    setAdded((prev) =>
      prev.some((u) => u.id === user.id) ? prev : [...prev, user],
    );
    setIds((prev) => (prev.includes(user.id) ? prev : [...prev, user.id]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || ids.length < 2) return;
    try {
      await onCreate(name.trim(), ids);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 grid place-items-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5"
      >
        <h2 className="text-lg font-bold">Tạo nhóm mới</h2>
        <input
          className="field"
          placeholder="Tên nhóm"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <UserSearch actionLabel="Thêm" onSelect={addUser} />
        <div className="max-h-48 space-y-2 overflow-y-auto">
          {people.map((u) => (
            <label key={u.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={ids.includes(u.id)}
                onChange={() => toggle(u.id)}
              />
              {u.name}
            </label>
          ))}
          {!people.length && (
            <p className="text-sm text-slate-500">
              Chưa nhắn tin với ai. Hãy tìm bằng ID.
            </p>
          )}
        </div>
        <p className="text-sm text-slate-500">
          Đã chọn {ids.length}, cần ít nhất 2 người.
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Hủy
          </button>
          <button className="btn" disabled={!name.trim() || ids.length < 2}>
            Tạo nhóm
          </button>
        </div>
      </form>
    </div>
  );
}
