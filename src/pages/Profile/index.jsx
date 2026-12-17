import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "@/components/Avatar";
import UserCode from "@/features/chat/components/UserCode";
import routes from "@/config/routes";
import {
  updateProfile,
  changePassword,
  uploadAvatar,
} from "@/services/authService";

function Notice({ msg }) {
  return (
    msg && (
      <p className={`text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`}>
        {msg.text}
      </p>
    )
  );
}

const run = async (setMsg, action, success) => {
  try {
    await action();
    setMsg({ ok: true, text: success });
  } catch (err) {
    setMsg({ ok: false, text: err.message });
  }
};

export default function Profile() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user")),
  );
  const [name, setName] = useState(user.name);
  const [avatarMsg, setAvatarMsg] = useState(null);
  const [nameMsg, setNameMsg] = useState(null);
  const [passMsg, setPassMsg] = useState(null);
  const fileRef = useRef(null);

  const changeAvatar = (e) => {
    const picked = e.target.files[0];
    e.target.value = "";
    if (!picked) return;
    if (picked.size > 2 * 1024 * 1024)
      return setAvatarMsg({ ok: false, text: "Ảnh tối đa 2MB" });
    run(
      setAvatarMsg,
      async () => setUser(await uploadAvatar(picked)),
      "Đã cập nhật ảnh đại diện",
    );
  };

  const saveName = (e) => {
    e.preventDefault();
    run(
      setNameMsg,
      async () => setUser(await updateProfile(name.trim())),
      "Đã lưu tên",
    );
  };

  const savePassword = (e) => {
    e.preventDefault();
    const form = e.target;
    const { currentPassword, newPassword, confirm } = Object.fromEntries(
      new FormData(form),
    );
    if (newPassword !== confirm)
      return setPassMsg({ ok: false, text: "Mật khẩu nhập lại không khớp" });
    run(
      setPassMsg,
      async () => {
        await changePassword(currentPassword, newPassword);
        form.reset();
      },
      "Đã đổi mật khẩu",
    );
  };

  return (
    <main className="min-h-dvh bg-canvas p-4">
      <div className="mx-auto max-w-md space-y-4">
        <Link className="btn-ghost inline-block" to={routes.chat}>
          Quay lại trò chuyện
        </Link>

        <section className="space-y-3 rounded-2xl bg-white p-5">
          <h1 className="text-xl font-bold text-brand">Hồ sơ</h1>
          <div className="flex items-center gap-4">
            <Avatar name={user.name} src={user.avatarUrl} size="size-24" />
            <div className="space-y-1">
              <input
                ref={fileRef}
                type="file"
                hidden
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={changeAvatar}
              />
              <button
                type="button"
                className="btn"
                onClick={() => fileRef.current.click()}
              >
                Đổi ảnh đại diện
              </button>
              <p className="text-sm text-slate-500">
                JPG, PNG, GIF hoặc WebP, tối đa 2MB
              </p>
            </div>
          </div>
          <Notice msg={avatarMsg} />
          <p className="text-sm text-slate-500">Email: {user.email}</p>
          <UserCode code={user.code} />
        </section>

        <form
          onSubmit={saveName}
          className="space-y-3 rounded-2xl bg-white p-5"
        >
          <h2 className="font-bold">Đổi tên</h2>
          <input
            className="field"
            value={name}
            maxLength={50}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Notice msg={nameMsg} />
          <button
            className="btn"
            disabled={!name.trim() || name.trim() === user.name}
          >
            Lưu tên
          </button>
        </form>

        <form
          onSubmit={savePassword}
          className="space-y-3 rounded-2xl bg-white p-5"
        >
          <h2 className="font-bold">Đổi mật khẩu</h2>
          <input
            className="field"
            name="currentPassword"
            type="password"
            placeholder="Mật khẩu hiện tại"
            required
          />
          <input
            className="field"
            name="newPassword"
            type="password"
            placeholder="Mật khẩu mới (từ 6 ký tự)"
            minLength={6}
            required
          />
          <input
            className="field"
            name="confirm"
            type="password"
            placeholder="Nhập lại mật khẩu mới"
            minLength={6}
            required
          />
          <Notice msg={passMsg} />
          <button className="btn">Đổi mật khẩu</button>
        </form>
      </div>
    </main>
  );
}
