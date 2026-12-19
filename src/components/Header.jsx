import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import routes from "@/config/routes";
import { logout } from "@/services/authService";
import useTheme from "@/hooks/useTheme";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 font-medium ${isActive ? "bg-brand-soft text-brand" : "text-slate-600 hover:bg-canvas"}`;

export default function Header() {
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  const { dark, toggle } = useTheme();
  const handleLogout = () => {
    logout();
    setLoggedIn(false);
    navigate(routes.home);
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2">
      <Link to={routes.home} className="text-xl font-bold text-brand">
        ChatHub
      </Link>
      <nav className="flex items-center gap-1">
        <NavLink to={routes.chat} className={linkClass}>
          Chatapp
        </NavLink>
        <NavLink to={routes.chatbot} className={linkClass}>
          Chatbot
        </NavLink>
        <button
          className="btn-ghost"
          onClick={toggle}
          title="Đổi giao diện sáng hoặc tối"
          aria-label="Đổi giao diện sáng hoặc tối"
        >
          {dark ? "Sáng" : "Tối"}
        </button>
        {loggedIn ? (
          <button className="btn-ghost" onClick={handleLogout}>
            Đăng xuất
          </button>
        ) : (
          <Link className="btn" to={routes.login}>
            Đăng nhập
          </Link>
        )}
      </nav>
    </header>
  );
}
