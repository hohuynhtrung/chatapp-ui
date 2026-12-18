import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "@/layouts/AuthLayout";
import routes from "@/config/routes";
import { authenticate } from "@/services/authService";

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";
  const title = isRegister ? "Đăng ký" : "Đăng nhập";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authenticate(mode, Object.fromEntries(new FormData(e.target)));
      navigate(routes.home);
    } catch (err) {
      setError(err.status ? err.message : "Không kết nối được máy chủ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6"
      >
        <h1 className="text-2xl font-bold text-brand">{title}</h1>
        {isRegister && (
          <input className="field" name="name" placeholder="Họ tên" required />
        )}
        <input
          className="field"
          name="email"
          type="email"
          placeholder="Email"
          required
        />
        <input
          className="field"
          name="password"
          type="password"
          placeholder="Mật khẩu"
          minLength={6}
          required
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={loading}>
          {title}
        </button>
        <button
          type="button"
          className="btn-ghost w-full"
          onClick={() => {
            setMode(isRegister ? "login" : "register");
            setError("");
          }}
        >
          {isRegister
            ? "Đã có tài khoản? Đăng nhập"
            : "Chưa có tài khoản? Đăng ký"}
        </button>
      </form>
    </AuthLayout>
  );
}
